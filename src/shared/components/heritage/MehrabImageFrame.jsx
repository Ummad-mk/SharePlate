import { MiniArch } from './MiniArch.jsx';

/**
 * Reusable pointed Mughal Mehrab (ogee) arch image frame for SharePlate.
 * Delegates directly to MiniArch so all cards and showcase frames share the
 * exact 4-centered rounded-shoulder curve, double hairline border, and 8-petal floral spandrels.
 */
export function MehrabImageFrame(props) {
  return <MiniArch {...props} />;
}

export default MehrabImageFrame;
