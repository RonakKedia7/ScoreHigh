/**
 * A score hung plate by plate, as on a scoreboard at the ground. Only the
 * plates that change drop in.
 */
const NumberPlates = ({
  value,
  small = false,
}: {
  /** Digits and a slash, such as 142/3. */
  value: string;
  small?: boolean;
}) => {
  const groups = value.split("/");
  return (
    <div
      className={`flex items-center gap-[3px] font-bold ${small ? "h-11 text-[28px]" : "h-[62px] text-[36px] min-[400px]:text-[42px]"}`}
    >
      <span className="sr-only">{groups.join(" for ")}</span>
      {groups.flatMap((group, groupIndex) => [
        groupIndex > 0 ? (
          <span
            key="slash"
            aria-hidden
            className={`px-1 font-semibold ${small ? "text-ink" : "text-ivory"}`}
          >
            /
          </span>
        ) : null,
        ...[...group].map((digit, index) => (
          // Counted from the right, so the units plate stays the units plate.
          <span
            key={`${groupIndex}-${group.length - index}`}
            aria-hidden
            className={`h-full overflow-hidden rounded-[5px] bg-pavilion ${small ? "w-8" : "w-[38px] min-[400px]:w-[45px]"}`}
          >
            <span
              // A new key when the digit changes, so the new one drops in.
              key={digit}
              className="relative flex h-full animate-drop items-center justify-center rounded-[5px] border border-ivory/20 bg-board text-ivory"
            >
              <span className="absolute left-1.5 top-1 size-1 rounded-full bg-brass" />
              <span className="absolute right-1.5 top-1 size-1 rounded-full bg-brass" />
              {digit}
            </span>
          </span>
        )),
      ])}
    </div>
  );
};

export default NumberPlates;
