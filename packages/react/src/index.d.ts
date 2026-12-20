import type { FunctionComponent, ReactElement } from "react";
import type { Edition, Masthead as M, Article as A, Sidebar as S } from "@mariosakka/newsprinter-core";
export const Newsprinter: FunctionComponent<{ edition: Edition }>;
export const Masthead: FunctionComponent<{ masthead: M }>;
export const Article: FunctionComponent<{ article: A; lead?: boolean }>;
export const Sidebar: FunctionComponent<{ sidebar: S }>;
export type { ReactElement };
