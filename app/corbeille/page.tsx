import CorbeilleManager from "@/components/CorbeilleManager/CorbeilleManager";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Corbeille | Tsinjo Aina",
  description: "Gérer les éléments supprimés de la plateforme",
};

export default function CorbeillePage() {
  return <CorbeilleManager />;
}
