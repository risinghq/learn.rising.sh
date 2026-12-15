import { useEffect, useState } from "react";

export function useLocalStorage(key, initial) {
  return useState(initial);
}
