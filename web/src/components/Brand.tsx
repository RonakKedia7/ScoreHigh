import { MARK } from "../brand";

const Brand = () => (
  <div className="flex items-center gap-2">
    {/* Drawn in code, so there is nothing for next/image to make smaller. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={MARK} alt="" className="size-7" />
    <span className="font-heading text-lg font-semibold text-ivory">
      ScoreHigh
    </span>
  </div>
);

export default Brand;
