"use client";
import { useParams } from "next/navigation";
import { OnlineGame } from "@/game/online";

export default function OnlineRoomPage() {
  const params = useParams();
  const roomId = params?.room as string;
  if (!roomId) return <p>No room id</p>;
  return <OnlineGame roomId={roomId} />;
} 