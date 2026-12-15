"use client";

import { ROOM_CODE_PATTERN } from "@one-way/core";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { BUTTON_CLASS } from "@/shared/buttonClass";

const ROOM_CODE_LENGTH = 6;

export function JoinRoomForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const isValid = ROOM_CODE_PATTERN.test(code);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isValid) router.push(`/room/${code}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        aria-label="Room code"
        inputMode="numeric"
        autoComplete="off"
        maxLength={ROOM_CODE_LENGTH}
        placeholder="Room code"
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
        className="w-32 rounded-md border border-slate-300 px-3 py-2 text-center text-sm tracking-widest"
      />
      <button
        type="submit"
        disabled={!isValid}
        className={`${BUTTON_CLASS} disabled:cursor-not-allowed disabled:opacity-40`}
      >
        Join
      </button>
    </form>
  );
}
