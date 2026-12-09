import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CLAIMS,
  INITIAL_DONATIONS,
  INITIAL_IMPACT,
  INITIAL_NOTIFICATIONS,
  INITIAL_TASKS,
  STORAGE_KEYS
} from '@/shared/data/seedData';
import { useSocket } from './SocketContext.jsx';

const DonationsContext = createContext(null);

function readOrSeed(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse errors and re-seed
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

export function DonationsProvider({ children }) {
  const [donations, setDonations] = useState(() => readOrSeed(STORAGE_KEYS.DONATIONS, INITIAL_DONATIONS));
  const [claims, setClaims] = useState(() => readOrSeed(STORAGE_KEYS.CLAIMS, INITIAL_CLAIMS));
  const [tasks, setTasks] = useState(() => readOrSeed(STORAGE_KEYS.TASKS, INITIAL_TASKS));
  const [notifications, setNotifications] = useState(() => readOrSeed(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS));
  const [impact, setImpact] = useState(() => readOrSeed(STORAGE_KEYS.IMPACT, INITIAL_IMPACT));
  const [reports, setReports] = useState(() => readOrSeed(STORAGE_KEYS.REPORTS, []));
  const socketCtx = useSocket();
  const socket = socketCtx?.socket;

  useEffect(() => {
    if (!socket) return;

    const onDonationNew = (donation) => {
      setDonations((prev) => {
        if (prev.some((d) => (d._id || d.id) === (donation._id || donation.id))) return prev;
        return [donation, ...prev];
      });
    };

    const onDonationUpdated = (donation) => {
      const targetId = donation._id || donation.id;
      setDonations((prev) => prev.map((d) => ((d._id || d.id) === targetId ? { ...d, ...donation } : d)));
    };

    const onDonationRemoved = ({ donationId }) => {
      setDonations((prev) => prev.filter((d) => (d._id || d.id) !== donationId));
    };

    const onNotificationNew = (notif) => {
      setNotifications((prev) => [{ unread: true, ...notif, id: notif._id || notif.id || `notif-${Date.now()}` }, ...prev]);
    };

    socket.on('donation:new', onDonationNew);
    socket.on('donation:updated', onDonationUpdated);
    socket.on('donation:removed', onDonationRemoved);
    socket.on('notification:new', onNotificationNew);

    return () => {
      socket.off('donation:new', onDonationNew);
      socket.off('donation:updated', onDonationUpdated);
      socket.off('donation:removed', onDonationRemoved);
      socket.off('notification:new', onNotificationNew);
    };
  }, [socket]);

  const persistDonations = useCallback((updater) => {
    setDonations((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(next));
      return next;
    });
  }, []);

  const persistClaims = useCallback((updater) => {
    setClaims((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(next));
      return next;
    });
  }, []);

  const persistTasks = useCallback((updater) => {
    setTasks((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(next));
      return next;
    });
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => {
      const next = [{ id: `notif-${Date.now()}`, unread: true, ...notif }, ...prev];
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(next));
      return next;
    });
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, unread: false }));
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(next));
      return next;
    });
  }, []);

  const addDonation = useCallback((donationData) => {
    const newDonation = {
      id: `food-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'available',
      ...donationData
    };
    persistDonations((prev) => [newDonation, ...prev]);

    setImpact((prev) => {
      const next = {
        ...prev,
        mealsSaved: prev.mealsSaved + (parseInt(donationData.quantity, 10) || 25)
      };
      localStorage.setItem(STORAGE_KEYS.IMPACT, JSON.stringify(next));
      return next;
    });

    addNotification({
      title: 'New Donation Posted',
      message: `${newDonation.title} is now available on the live receiver feed.`,
      time: 'Just now'
    });

    return newDonation;
  }, [persistDonations, addNotification]);

  const updateDonation = useCallback((id, updates) => {
    let updated = null;
    persistDonations((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          updated = { ...d, ...updates };
          return updated;
        }
        return d;
      })
    );
    return updated;
  }, [persistDonations]);

  const claimDonation = useCallback((donationId, receiverName = 'Edhi Foundation Shelter Home') => {
    const donation = donations.find((d) => d.id === donationId);
    if (!donation) return null;

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    updateDonation(donationId, {
      status: 'claimed',
      claimedBy: receiverName,
      claimedAt: new Date().toISOString(),
      claimOtp: otp
    });

    const newClaim = {
      claimId: `CLM-${Math.floor(1000 + Math.random() * 9000)}`,
      donationId,
      receiverName,
      status: 'Claimed',
      claimedAt: new Date().toISOString(),
      otpCode: otp,
      title: donation.title,
      donor: donation.donor?.name || 'Donor',
      address: donation.address
    };
    persistClaims((prev) => [newClaim, ...prev]);

    const newTask = {
      taskId: `TSK-${Math.floor(100 + Math.random() * 900)}`,
      donationId,
      title: donation.title,
      pickup: donation.address,
      dropoff: `${receiverName} Center`,
      distance: donation.distance || '2.8 km',
      status: 'available',
      volunteerName: null,
      safeUntil: donation.safeUntil
    };
    persistTasks((prev) => [newTask, ...prev]);

    addNotification({
      title: 'Food Claimed Successfully',
      message: `You claimed "${donation.title}". Verification OTP is ${otp}.`,
      time: 'Just now'
    });

    return newClaim;
  }, [donations, updateDonation, persistClaims, persistTasks, addNotification]);

  const updateClaim = useCallback((claimId, updates) => {
    persistClaims((prev) =>
      prev.map((c) => (c.claimId === claimId ? { ...c, ...updates } : c))
    );
  }, [persistClaims]);

  const acceptTask = useCallback((taskId, volunteerName = 'Volunteer Partner') => {
    let targetDonationId = null;
    persistTasks((prev) =>
      prev.map((t) => {
        if (t.taskId === taskId) {
          targetDonationId = t.donationId;
          return { ...t, status: 'assigned', volunteerName };
        }
        return t;
      })
    );
    if (targetDonationId) {
      updateDonation(targetDonationId, { status: 'assigned', assignedVolunteer: volunteerName });
    }
  }, [persistTasks, updateDonation]);

  const updateTaskStatus = useCallback((taskId, newStatus) => {
    let targetDonationId = null;
    persistTasks((prev) =>
      prev.map((t) => {
        if (t.taskId === taskId) {
          targetDonationId = t.donationId;
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
    if (targetDonationId) {
      updateDonation(targetDonationId, { status: newStatus });
    }
  }, [persistTasks, updateDonation]);

  const saveReport = useCallback((report) => {
    setReports((prev) => {
      const next = [{ id: `REP-${Date.now()}`, date: new Date().toISOString(), ...report }, ...prev];
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(INITIAL_DONATIONS));
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(INITIAL_CLAIMS));
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(INITIAL_TASKS));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem(STORAGE_KEYS.IMPACT, JSON.stringify(INITIAL_IMPACT));
    setDonations(INITIAL_DONATIONS);
    setClaims(INITIAL_CLAIMS);
    setTasks(INITIAL_TASKS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setImpact(INITIAL_IMPACT);
  }, []);

  return (
    <DonationsContext.Provider
      value={{
        donations,
        claims,
        tasks,
        notifications,
        impact,
        reports,
        addDonation,
        updateDonation,
        claimDonation,
        updateClaim,
        acceptTask,
        updateTaskStatus,
        addNotification,
        markNotificationsRead,
        saveReport,
        resetDemoData
      }}
    >
      {children}
    </DonationsContext.Provider>
  );
}

export function useDonations() {
  const ctx = useContext(DonationsContext);
  if (!ctx) throw new Error('useDonations must be used within DonationsProvider');
  return ctx;
}
