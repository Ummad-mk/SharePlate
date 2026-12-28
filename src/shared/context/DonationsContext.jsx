import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  adminApi,
  claimsApi,
  dispatchesApi,
  donationsApi,
  hasAuthToken,
  notificationsApi,
  statsApi,
} from '@/shared/api';
import { useAuth } from './AuthContext.jsx';
import { useSocket } from './SocketContext.jsx';
import { useToast } from './ToastContext.jsx';

const DonationsContext = createContext(null);

const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

const LAHORE_CENTER = { lat: 31.5204, lng: 74.3587 };

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const FOOD_TYPE_LABELS = {
  cooked: 'Cooked Meals',
  bakery: 'Bakery & Bread',
  fruit_veg: 'Raw Produce',
  packaged: 'Packaged Snacks',
  drinks: 'Beverages',
  other: 'Dairy',
};

const VALID_FOOD_TYPES = new Set(['cooked', 'bakery', 'packaged', 'fruit_veg', 'drinks', 'other']);
const VALID_UNITS = new Set(['meals', 'plates', 'kg', 'packs', 'pieces']);

function normalizeDonation(d) {
  if (!d) return null;
  const primary = Array.isArray(d.items) && d.items.length > 0 ? d.items[0] : null;
  const coords = d.location?.coordinates || d.publicLocation?.coordinates;
  const lat = d.lat ?? (Array.isArray(coords) ? coords[1] : 31.5204);
  const lng = d.lng ?? (Array.isArray(coords) ? coords[0] : 74.3587);
  const remainingQtySum = Array.isArray(d.items) && d.items.length > 0
    ? d.items.reduce((s, it) => s + (it.remainingQty ?? it.totalQty ?? 0), 0)
    : null;
  const totalQty =
    remainingQtySum !== null ? remainingQtySum : d.totalMealsEstimate || 25;

  const rawMedia = Array.isArray(d.media) && d.media.length > 0
    ? d.media.filter((m) => m && m.url)
    : (d.photo || primary?.photoUrl ? [{ url: d.photo || primary.photoUrl, type: 'image' }] : []);
  const firstImage = rawMedia.find((m) => m.type !== 'video')?.url;

  return {
    ...d,
    id: d._id || d.id,
    title: d.title || primary?.name || 'Surplus Food Batch',
    category: d.category || FOOD_TYPE_LABELS[primary?.foodType] || 'Cooked Meals',
    quantity: d.quantity || `${totalQty} servings`,
    lat,
    lng,
    safeUntil: d.safeUntil || primary?.bestBefore || d.pickupWindowEnd || new Date(Date.now() + 3 * 3600000).toISOString(),
    address: d.address || (d.areaName ? `${d.areaName}, Lahore` : 'Lahore'),
    media: rawMedia,
    photo: d.photo || firstImage || primary?.photoUrl || DEFAULT_PHOTO,
    distance:
      d.distance ||
      `${Math.max(0.2, haversineKm(LAHORE_CENTER.lat, LAHORE_CENTER.lng, lat, lng)).toFixed(1)} km`,
    donor:
      d.donor ||
      (d.donorId && typeof d.donorId === 'object'
        ? {
            id: d.donorId._id || d.donorId.id,
            name: d.donorId.orgName || d.donorId.name || 'Partner Kitchen',
            verified: Boolean(d.donorId.isVerified),
            rating: d.donorId.rating ?? null,
          }
        : { name: 'Partner Kitchen', verified: false, rating: null }),
  };
}

function normalizeClaim(c) {
  if (!c) return null;
  const donationObj = c.donationId && typeof c.donationId === 'object' ? c.donationId : null;
  const primary = donationObj?.items?.[0];
  return {
    ...c,
    claimId: c.claimId || c._id,
    _id: c._id || c.claimId,
    donationId: donationObj?._id || c.donationId,
    otpCode: c.pickupCode || c.otpCode,
    title: c.title || primary?.name || 'Surplus Food Package',
    donor: c.donor || donationObj?.areaName || 'Partner Kitchen',
    address:
      c.address ||
      donationObj?.address ||
      (donationObj?.areaName ? `${donationObj.areaName}, Lahore` : 'Pickup Point'),
    claimedAt: c.claimedAt || c.createdAt || new Date().toISOString(),
  };
}

export function DonationsProvider({ children }) {
  const { currentUser } = useAuth();
  const socketCtx = useSocket();
  const socket = socketCtx?.socket;
  const { toast } = useToast();

  const [donations, setDonations] = useState([]);
  const [myDonations, setMyDonations] = useState([]);
  const [claims, setClaims] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reports, setReports] = useState([]);
  const [impact, setImpact] = useState({
    mealsSaved: 0,
    kgDiverted: 0,
    co2SavedKg: 0,
    activeDonors: 0,
    partnerNGOs: 0,
  });
  const [impactLoaded, setImpactLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      const [donRes, impactRes] = await Promise.allSettled([
        donationsApi.list(),
        statsApi.impact(),
      ]);

      let baseList = [];
      if (donRes.status === 'fulfilled' && Array.isArray(donRes.value?.donations)) {
        baseList = donRes.value.donations.map(normalizeDonation);
      }

      if (impactRes.status === 'fulfilled' && impactRes.value) {
        const d = impactRes.value;
        setImpact({
          mealsSaved: d.mealsRescued ?? 0,
          kgDiverted: d.kgDiverted ?? 0,
          co2SavedKg: d.co2SavedKg ?? 0,
          activeDonors: d.donors ?? 0,
          partnerNGOs: d.volunteers ?? 0,
        });
      }
      setImpactLoaded(true);

      const token =
        typeof localStorage !== 'undefined' ? localStorage.getItem('shareplate_jwt_v1') : null;

      if (token && currentUser) {
        const backendRole = currentUser.backendRole || currentUser.role;
        const [mineDonRes, mineClaimsRes, dispatchesRes, notifRes, reportsRes] = await Promise.allSettled([
          backendRole === 'donor' || backendRole === 'admin'
            ? donationsApi.mine()
            : Promise.resolve(null),
          backendRole === 'volunteer' || backendRole === 'receiver' || backendRole === 'admin'
            ? claimsApi.mine()
            : Promise.resolve(null),
          backendRole === 'admin' || backendRole === 'volunteer' || backendRole === 'receiver'
            ? dispatchesApi.list()
            : Promise.resolve(null),
          notificationsApi.list(),
          backendRole === 'admin' ? adminApi.listReports() : Promise.resolve(null),
        ]);

        if (mineDonRes.status === 'fulfilled' && Array.isArray(mineDonRes.value?.donations)) {
          const mineNormalized = mineDonRes.value.donations.map(normalizeDonation);
          setMyDonations(mineNormalized);
          const merged = new Map();
          [...mineNormalized, ...baseList].forEach((item) => {
            if (item?.id) merged.set(item.id, item);
          });
          baseList = Array.from(merged.values());
        } else if (backendRole !== 'donor' && backendRole !== 'admin') {
          setMyDonations([]);
        }

        if (dispatchesRes.status === 'fulfilled' && Array.isArray(dispatchesRes.value?.dispatches)) {
          setTasks(
            dispatchesRes.value.dispatches.map((d) => ({
              taskId: d._id,
              donationId: d.donationId,
              claimId: d.claimId,
              title: d.title,
              pickup: d.pickupAddress,
              dropoff: d.dropoffAddress,
              distance: `${d.distanceKm || 2.5} km`,
              status: d.status === 'open' ? 'available' : d.status,
              volunteerName: d.volunteerName,
              riderLocation: d.riderLocation,
              safeUntil: d.safeUntil,
            }))
          );
        }

        if (mineClaimsRes.status === 'fulfilled' && Array.isArray(mineClaimsRes.value?.claims)) {
          setClaims(mineClaimsRes.value.claims.map(normalizeClaim));
        }

        if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value?.notifications)) {
          setNotifications(
            notifRes.value.notifications.map((n) => ({
              ...n,
              id: n._id || n.id,
              unread: n.isRead === false,
            }))
          );
        }

        if (reportsRes.status === 'fulfilled' && Array.isArray(reportsRes.value?.reports)) {
          setReports(reportsRes.value.reports);
        }
      } else {
        setMyDonations([]);
        setClaims([]);
        setTasks([]);
        setNotifications([]);
      }

      setDonations(baseList);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!socket) return;

    const onDonationNew = (donation) => {
      const norm = normalizeDonation(donation);
      if (!norm) return;
      setDonations((prev) => {
        if (prev.some((d) => d.id === norm.id)) return prev;
        return [norm, ...prev];
      });
    };

    const onDonationUpdated = (donation) => {
      const norm = normalizeDonation(donation);
      if (!norm) return;
      setDonations((prev) => prev.map((d) => (d.id === norm.id ? { ...d, ...norm } : d)));
    };

    const onDonationRemoved = ({ donationId }) => {
      setDonations((prev) => prev.filter((d) => d.id !== donationId));
    };

    const onNotificationNew = (notif) => {
      const id = notif._id || notif.id || `notif-${Date.now()}`;
      setNotifications((prev) => {
        if (prev.some((n) => n.id === id)) return prev;
        return [{ unread: true, ...notif, id }, ...prev];
      });
      // Display a live web toast immediately whenever the web app is open
      const tone =
        notif.type === 'urgent_donation' || notif.type === 'donation_cancelled'
          ? 'warning'
          : notif.type === 'rescue_completed' || notif.type === 'claim_created' || notif.type === 'dispatch_assigned'
            ? 'success'
            : 'info';
      const label = notif.title ? `${notif.title}: ${notif.message}` : notif.message;
      if (label) {
        toast(label, tone, 5000);
      }
    };

    const onDispatchNew = (d) => {
      if (!d?._id) return;
      const mapped = {
        taskId: d._id,
        donationId: d.donationId,
        claimId: d.claimId,
        title: d.title,
        pickup: d.pickupAddress,
        dropoff: d.dropoffAddress,
        distance: `${d.distanceKm || 2.5} km`,
        status: d.status === 'open' ? 'available' : d.status,
        volunteerName: d.volunteerName,
        riderLocation: d.riderLocation,
        safeUntil: d.safeUntil,
      };
      setTasks((prev) => {
        if (prev.some((t) => t.taskId === mapped.taskId)) return prev;
        return [mapped, ...prev];
      });
    };

    const onDispatchUpdated = (d) => {
      setTasks((prev) => {
        const exists = prev.some((t) => t.taskId === d._id);
        if (!exists) return prev;
        return prev.map((t) =>
          t.taskId === d._id
            ? {
                ...t,
                status: d.status === 'open' ? 'available' : d.status,
                volunteerName: d.volunteerName,
                riderLocation: d.riderLocation,
              }
            : t
        );
      });
    };

    const onRiderLocation = ({ dispatchId, lat, lng, updatedAt }) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.taskId === dispatchId
            ? { ...t, riderLocation: { lat, lng, updatedAt } }
            : t
        )
      );
    };

    socket.on('donation:new', onDonationNew);
    socket.on('donation:updated', onDonationUpdated);
    socket.on('donation:removed', onDonationRemoved);
    socket.on('notification:new', onNotificationNew);
    socket.on('dispatch:new', onDispatchNew);
    socket.on('dispatch:updated', onDispatchUpdated);
    socket.on('rider:location', onRiderLocation);

    return () => {
      socket.off('donation:new', onDonationNew);
      socket.off('donation:updated', onDonationUpdated);
      socket.off('donation:removed', onDonationRemoved);
      socket.off('notification:new', onNotificationNew);
      socket.off('dispatch:new', onDispatchNew);
      socket.off('dispatch:updated', onDispatchUpdated);
      socket.off('rider:location', onRiderLocation);
    };
  }, [socket, toast]);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [{ id: `notif-${Date.now()}`, unread: true, ...notif }, ...prev]);
  }, []);

  const markNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false, isRead: true })));
    try {
      await notificationsApi.markRead();
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  const addDonation = useCallback(async (donationData) => {
    const rawItems = Array.isArray(donationData.items) && donationData.items.length > 0
      ? donationData.items
      : [
          {
            name: donationData.title || 'Surplus Food Batch',
            foodType: VALID_FOOD_TYPES.has(donationData.type) ? donationData.type : 'cooked',
            unit: 'meals',
            totalQty: parseInt(donationData.quantity, 10) || donationData.servingsEstimate || 25,
            bestBefore: donationData.safeUntil || new Date(Date.now() + 4 * 3600000).toISOString(),
            photoUrl: donationData.photo || '',
          },
        ];

    const payload = {
      address: donationData.address || 'Gulberg III, Lahore',
      areaName: donationData.areaName || 'Gulberg III',
      location: donationData.location || {
        type: 'Point',
        coordinates: [donationData.lng ?? 74.3512, donationData.lat ?? 31.5135],
      },
      pickupWindowStart: donationData.pickupWindowStart || new Date().toISOString(),
      pickupWindowEnd:
        donationData.pickupWindowEnd ||
        donationData.safeUntil ||
        new Date(Date.now() + 5 * 3600000).toISOString(),
      allowPartial: donationData.allowPartial ?? true,
      minPortion: Number(donationData.minPortion) || 5,
      isWeddingSurplus: Boolean(donationData.isWeddingSurplus ?? donationData.isWedding),
      media: Array.isArray(donationData.media) ? donationData.media : [],
      items: rawItems.map((it) => ({
        name: it.name || donationData.title || 'Surplus Food',
        foodType: VALID_FOOD_TYPES.has(it.foodType)
          ? it.foodType
          : it.foodType === 'produce'
            ? 'fruit_veg'
            : 'cooked',
        unit: VALID_UNITS.has(it.unit) ? it.unit : 'meals',
        mealsPerUnit: Number(it.mealsPerUnit) || 1,
        totalQty: Math.max(1, parseInt(it.totalQty, 10) || 25),
        bestBefore: it.bestBefore || new Date(Date.now() + 4 * 3600000).toISOString(),
        photoUrl: it.photoUrl || '',
        note: it.note || '',
        safetyChecks: {
          cooked: true,
          covered: true,
          storedProperly: true,
          noLeftoversFromPlates: true,
        },
      })),
    };

    const { donation } = await donationsApi.create(payload);
    const normalized = normalizeDonation(donation);
    setDonations((prev) => [normalized, ...prev.filter((d) => d.id !== normalized.id)]);
    setMyDonations((prev) => [normalized, ...prev.filter((d) => d.id !== normalized.id)]);
    return normalized;
  }, []);

  const updateDonation = useCallback(async (id, updates) => {
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
    setMyDonations((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
    try {
      const data = await donationsApi.update(id, updates);
      if (data?.donation) {
        const norm = normalizeDonation(data.donation);
        setDonations((prev) => prev.map((d) => (d.id === id ? norm : d)));
        setMyDonations((prev) => prev.map((d) => (d.id === id ? norm : d)));
        return norm;
      }
    } catch {
      // keep optimistic state if backend rejects partial/status update
    }
    return null;
  }, []);

  const claimDonation = useCallback(
    async (donationId) => {
      const target = donations.find((d) => d.id === donationId);
      if (!target) return null;

      const items = Array.isArray(target.items) ? target.items : [];
      const lines = items
        .filter((it) => (it.remainingQty ?? it.totalQty ?? 0) > 0)
        .map((it) => ({
          itemId: it._id || it.id,
          qty: Math.min(it.remainingQty ?? it.totalQty, target.minPortion || it.remainingQty || 1),
        }));

      if (lines.length === 0) return null;

      const res = await claimsApi.create(donationId, lines);
      const normClaim = normalizeClaim(res.claim);
      setClaims((prev) => [normClaim, ...prev]);
      if (res.donation) {
        const normDon = normalizeDonation(res.donation);
        setDonations((prev) => prev.map((d) => (d.id === donationId ? normDon : d)));
      }
      return normClaim;
    },
    [donations]
  );

  const updateClaim = useCallback(async (claimId, updates) => {
    setClaims((prev) => prev.map((c) => (c.claimId === claimId ? { ...c, ...updates } : c)));
    if (/received|collected/i.test(updates.status || '')) {
      try {
        await claimsApi.collect(claimId);
      } catch {
        // ignore if already collected
      }
    }
  }, []);

  const acceptTask = useCallback(async (taskId, volunteerName = 'Volunteer Partner') => {
    setTasks((prev) =>
      prev.map((t) => (t.taskId === taskId ? { ...t, status: 'assigned', volunteerName } : t))
    );
    try {
      await dispatchesApi.accept(taskId);
    } catch {
      // ignore for fallback sample tasks
    }
  }, []);

  const declineTask = useCallback(async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.taskId !== taskId));
    try {
      await dispatchesApi.decline(taskId);
    } catch {
      // ignore for fallback sample tasks
    }
  }, []);

  const updateTaskStatus = useCallback(async (taskId, newStatus, code) => {
    let previousStatus = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.taskId === taskId) {
          previousStatus = t.status;
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
    try {
      await dispatchesApi.updateStatus(taskId, newStatus, code);
    } catch (err) {
      if (code) {
        if (previousStatus !== null) {
          setTasks((prev) =>
            prev.map((t) => (t.taskId === taskId ? { ...t, status: previousStatus } : t))
          );
        }
        throw err;
      }
      if (newStatus === 'in_transit') {
        try {
          await claimsApi.collect(taskId);
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const broadcastRiderLocation = useCallback(async (taskId, lat, lng) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? { ...t, riderLocation: { lat, lng, updatedAt: new Date().toISOString() } }
          : t
      )
    );
    try {
      await dispatchesApi.updateLocation(taskId, lat, lng);
    } catch {
      // ignore for sample dispatches
    }
  }, []);

  const saveReport = useCallback(async (report) => {
    if (report?.claimId && report?.reason) {
      try {
        const res = await claimsApi.report(report.claimId, report.reason);
        if (res?.report) {
          setReports((prev) => [res.report, ...prev]);
          return res.report;
        }
      } catch {
        // fallback to in-memory
      }
    }
    const nextReport = { id: `REP-${Date.now()}`, date: new Date().toISOString(), ...report };
    setReports((prev) => [nextReport, ...prev]);
    return nextReport;
  }, []);

  const resetDemoData = useCallback(async () => {
    await refreshData();
  }, [refreshData]);

  return (
    <DonationsContext.Provider
      value={{
        donations,
        myDonations,
        claims,
        tasks,
        notifications,
        impact,
        impactLoaded,
        reports,
        loading,
        refreshData,
        addDonation,
        updateDonation,
        claimDonation,
        updateClaim,
        acceptTask,
        declineTask,
        updateTaskStatus,
        broadcastRiderLocation,
        addNotification,
        markNotificationsRead,
        saveReport,
        resetDemoData,
      }}
    >
      {children}
    </DonationsContext.Provider>
  );
}

export function useDonations() {
  const ctx = useContext(DonationsContext);
  if (!ctx) throw new Error('useDonations must be used inside <DonationsProvider>');
  return ctx;
}
