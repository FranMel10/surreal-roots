import { redirect } from "next/navigation";

export default function PhonePage() {
  redirect("/sign-in?redirect_url=/checkout");
}
