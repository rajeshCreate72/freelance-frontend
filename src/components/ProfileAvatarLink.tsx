"use client";

import Image from "next/image";
import Link from "next/link";
import emptyAvatar from "@/assets/empty_avatar.png";
import { useAuthRole } from "@/hooks/useAuthToken";

export default function ProfileAvatarLink() {
  const role = useAuthRole();
  const href =
    role === "client"
      ? "/client/dashboard#profile"
      : role === "freelancer"
        ? "/freelancer/dashboard#profile"
        : "/login";

  return (
    <Link
      href={href}
      aria-label={role ? "Go to your profile" : "Log in to view your profile"}
      title={role ? "Your profile" : "Log in"}
      className="inline-flex rounded-full ring-offset-background transition hover:ring-2 hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <Image
        src={emptyAvatar}
        alt=""
        width={40}
        height={40}
        className="size-10 rounded-full object-cover"
      />
    </Link>
  );
}
