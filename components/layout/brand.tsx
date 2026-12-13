import Image from "next/image";
import { Link } from "@/i18n/navigation";

export function Brand() {
  return (
    <Link href="/" className="sky-brand">
      <Image src="/shawn.jpg" width={37} height={37} alt="" />
      Shawn
    </Link>
  );
}
