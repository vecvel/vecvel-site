import Image from "next/image";
import Link from "next/link";
import { APP_NAME } from "@/data/constants";

const TextLogo = () => {
  return (
    <Link title={APP_NAME} href="/" className="block w-fit h-fit">
      <Image
        src={"/text-logo.png"}
        alt="logo"
        priority
        width={400}
        height={300}
        fetchPriority="high"
        loading="eager"
        className="dark:invert w-32 min-w-32 h-auto object-contain relative"
      />
    </Link>
  );
};

export default TextLogo;
