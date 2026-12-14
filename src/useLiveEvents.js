import { useEffect, useRef } from "react";
import { API_URL } from "./api";

/* Opens ONE live connection to the server while the component is on screen,
   and calls onChange(event) every time the server says "something changed". */
export default function useLiveEvents(onChange) {
  // Keep the newest onChange in a ref. The connection below is opened only once,
  // so without this it would keep calling the very first version of onChange.
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });

  useEffect(() => {
    // withCredentials sends the session cookie, so the server knows who is listening
    const source = new EventSource(`${API_URL}/api/events`, { withCredentials: true });

    // the server sends messages named "changed" (see publish() in events.js)
    source.addEventListener("changed", (e) => latest.current(JSON.parse(e.data)));

    // "open" fires on the first connect AND on every automatic reconnect.
    // After a reconnect we may have missed messages, so re-sync with the server.
    source.onopen = () => latest.current({ type: "open" });

    // cleanup: runs when the component leaves the screen. Without it, connections pile up.
    return () => source.close();
  }, []);
}