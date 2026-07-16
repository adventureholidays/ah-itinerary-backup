interface LogoProps {
  size?: "sm" | "md" | "lg" | number;
}

const sizeClasses = {
  sm: "w-16 h-12",
  md: "w-20 h-16",
  lg: "w-26 h-20",
};

export const Logo = ({ size = "lg" }: LogoProps) => {
  const sizeClass =
    typeof size === "number" ? `w-[${size}px] h-[${size}px]` : sizeClasses[size];

  return (
    <div className="flex items-center justify-center">
      <img
        src="/logo.png"
        alt="Adventure Holidays"
        className={`${sizeClass} object-contain`}
      />
    </div>
  );
};