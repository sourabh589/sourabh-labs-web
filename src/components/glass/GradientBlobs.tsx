"use client";

export function GradientBlobs() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-cream"
    >
      <div className="absolute -top-24 -left-20 h-[28rem] w-[28rem] rounded-full bg-olive/35 blur-[95px] animate-blob-slow" />
      <div className="absolute top-[18%] -right-24 h-[27rem] w-[27rem] rounded-full bg-sand/50 blur-[100px] animate-blob-medium" />
      <div className="absolute top-[52%] left-[12%] h-[24rem] w-[24rem] rounded-full bg-burnt/28 blur-[105px] animate-blob-medium" />
      <div className="absolute -bottom-28 right-[18%] h-[26rem] w-[26rem] rounded-full bg-olive/30 blur-[105px] animate-blob-slow" />
    </div>
  );
}
