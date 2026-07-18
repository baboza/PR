import { redirect } from "next/navigation";

export default function ScreenIndex() {
  // Redirect to a default screen ID if none is provided
  redirect("/screen/default");
}
