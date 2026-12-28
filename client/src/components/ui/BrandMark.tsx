import { Layers3 } from 'lucide-react';

const BrandMark = ({ className = '' }) => (
  <span role="img" aria-label="StaffPilot" className={`sp-brand-mark ${className}`}>
    <Layers3 aria-hidden="true" className="h-[60%] w-[60%]" strokeWidth={1.9} />
  </span>
);

export default BrandMark;
