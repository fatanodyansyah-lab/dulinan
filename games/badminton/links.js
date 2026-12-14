export function controllerUrl(page, code) {
  const url = new URL("./", page);
  const version = new URL(page).searchParams.get("v");
  if (version) url.searchParams.set("v", version);
  if (new URL(page).searchParams.get("relay") === "1")
    url.searchParams.set("relay", "1");
  url.searchParams.set("room", code);
  return url.href;
}

export function socketUrl(page) {
  const url = new URL(page);
  const room = url.searchParams.get("room");
  const socket = new URL("/", url);
  socket.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  if (["dulinan.space", "www.dulinan.space"].includes(url.hostname)) {
    socket.protocol = "wss:";
    socket.host =
      url.searchParams.get("relay") === "1"
        ? "badminton-dulinanspace.fural.space"
        : "ws.dulinan.space";
  }
  if (room !== null) socket.searchParams.set("room", room);
  return socket.href;
}
