let suspended = false;

export function sessionSuspended() {
  return suspended;
}

export function watchSessionConnection(onSuspend: () => void) {
  function suspend() {
    suspended = true;
    onSuspend();
  }
  function reconnect() {
    suspend();
    window.location.reload();
  }
  function restore(event: PageTransitionEvent) {
    if (event.persisted) reconnect();
  }
  if (navigator.onLine === false) suspend();
  window.addEventListener("offline", suspend);
  window.addEventListener("online", reconnect);
  window.addEventListener("pageshow", restore);
  return () => {
    window.removeEventListener("offline", suspend);
    window.removeEventListener("online", reconnect);
    window.removeEventListener("pageshow", restore);
  };
}
