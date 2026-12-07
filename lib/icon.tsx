/** Gold star on deep night blue — shared by PWA and Apple icons. */
export function StarIcon({ size }: { size: number }) {
  const s = size * 0.56;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at 50% 45%, #1B1F4B 0%, #0B1026 70%)",
      }}
    >
      <svg width={s} height={s} viewBox="0 0 24 24">
        <path
          d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z"
          fill="#FFD98A"
        />
      </svg>
    </div>
  );
}
