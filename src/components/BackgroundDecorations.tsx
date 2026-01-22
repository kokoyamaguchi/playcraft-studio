/**
 * Background Decorations Component
 */

import Image from 'next/image';

interface BackgroundDecorationsProps {
  className?: string;
}

const imgRectangle6 = "https://www.figma.com/api/mcp/asset/bdb0571a-49a7-4aa3-bdbb-716abc8a3de5";
const imgRectangle8 = "https://www.figma.com/api/mcp/asset/4a7169f4-3c7a-4341-8521-95090c1e56e1";
const imgRectangle7 = "https://www.figma.com/api/mcp/asset/d4eb1a49-5cf0-44eb-bbd0-2969e7fc39b0";

export default function BackgroundDecorations({ className = '' }: BackgroundDecorationsProps) {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <div className="absolute h-[268px] left-[1056px] opacity-[0.66] top-[616px] w-[192px] hidden lg:block">
        <Image alt="" src={imgRectangle6} width={192} height={268} className="absolute inset-0 max-w-none object-cover size-full" />
      </div>
      <div className="absolute h-[350px] left-[1228px] opacity-60 top-[178px] w-[250px] hidden lg:block">
        <Image alt="" src={imgRectangle8} width={250} height={350} className="absolute inset-0 max-w-none object-cover size-full" />
      </div>
      <div className="absolute h-[413px] left-[74px] opacity-[0.72] top-[430px] w-[295px] hidden lg:block">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <Image alt="" src={imgRectangle7} width={295} height={413} className="absolute max-w-none object-cover size-full" />
          <div className="absolute bg-white/20 inset-0" />
        </div>
      </div>
    </div>
  );
}
