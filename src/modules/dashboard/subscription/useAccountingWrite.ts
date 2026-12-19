"use client";

import { usePlanWrite } from "./usePlanWrite";

export const useAccountingWrite = () => usePlanWrite("accounting").canWrite;
