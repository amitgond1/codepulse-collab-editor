export const SOCKET_EVENTS = {
  JOIN_ROOM: "join_room",
  LEAVE_ROOM: "leave_room",
  CODE_CHANGE: "code_change",
  CODE_UPDATED: "code_updated",
  CODE_SAVED: "code_saved",
  SYNC_CODE: "sync_code",
  ROOM_PARTICIPANTS_UPDATED: "room_participants_updated",
  USER_TYPING: "user_typing",
  USER_STOPPED_TYPING: "user_stopped_typing",
  TYPING_INDICATOR: "typing_indicator",
  ERROR: "error_event"
};

export const LANGUAGE_OPTIONS = [
  { label: "JavaScript", value: "javascript" },
  { label: "TypeScript", value: "typescript" },
  { label: "Python", value: "python" },
  { label: "Java", value: "java" },
  { label: "C++", value: "cpp" },
  { label: "Go", value: "go" }
];
