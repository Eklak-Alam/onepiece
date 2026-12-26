import Image from "next/image";
import { me } from "@/lib/content";

export default function Avatar({ size = 64, dot = false }) {
  const initials = me.name.split(" ").map((w) => w[0]).join("");
  return (
    <span className="avatar" style={{ width: size, height: size, borderRadius: size * 0.28, fontSize: size * 0.34 }}>
      {me.photo ? <Image src={me.photo} alt={`${me.name}, ${me.role} in ${me.city}`} fill sizes={`${size}px`} /> : <span aria-hidden="true">{initials}</span>}
      {dot && <i className="dot" />}
    </span>
  );
}
