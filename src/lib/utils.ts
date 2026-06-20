import type { Menus, UserMenu, UserSidebarMenu } from "$lib/models/types";
import AtomIcon from "@lucide/svelte/icons/atom";
import BriefcaseIcon from "@lucide/svelte/icons/briefcase";
import CalendarDaysIcon from "@lucide/svelte/icons/calendar-days";
import CircleUserIcon from "@lucide/svelte/icons/circle-user";
import DatabaseBackupIcon from "@lucide/svelte/icons/database-backup";
import FileTextIcon from "@lucide/svelte/icons/file-text";
import HistoryIcon from "@lucide/svelte/icons/history";
import LayoutDashboardIcon from "@lucide/svelte/icons/layout-dashboard";
import LinkIcon from "@lucide/svelte/icons/link";
import MapIcon from "@lucide/svelte/icons/map";
import MenuIcon from "@lucide/svelte/icons/menu";
import MonitorIcon from "@lucide/svelte/icons/monitor";
import PlusIcon from "@lucide/svelte/icons/plus";
import ShieldUserIcon from "@lucide/svelte/icons/shield-user";
import UsersIcon from "@lucide/svelte/icons/users";
import { clsx, type ClassValue } from "clsx";
import { toast } from "svelte-sonner";
import { twMerge } from "tailwind-merge";

import { ENUM_ACTIONS } from "$lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any }
  ? Omit<T, "children">
  : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & {
  ref?: U | null;
};

export const getIcon = (icon: string) => {
  switch (icon) {
    case "monitoring":
      return MonitorIcon;
    case "calendar-event":
      return CalendarDaysIcon;
    case "briefcase":
      return BriefcaseIcon;
    case "afiliation":
      return LinkIcon;
    case "map":
      return MapIcon;
    case "dashboard":
      return LayoutDashboardIcon;
    case "users":
      return UsersIcon;
    case "user-circle":
      return CircleUserIcon;
    case "menu":
      return MenuIcon;
    case "contract":
      return FileTextIcon;
    case "data":
      return DatabaseBackupIcon;
    case "history":
      return HistoryIcon;
    case "atom":
      return AtomIcon;
    case "shield-user":
      return ShieldUserIcon;
    case "plus":
      return PlusIcon;
    default:
      return MenuIcon;
  }
};

const EXCLUDED_MENU_PATH_PREFIXES = [
  "/data-management",
  "/governance",
  "/operation",
  "/api/catalog",
  "/api/clearing-house",
  "/api/contract-agreement",
  "/api/metadata",
  "/api/policy",
  "/api/transfer",
  "/api/vocabulary",
];

const isExcludedMenuPath = (path?: string | null): boolean => {
  if (!path) return false;
  return EXCLUDED_MENU_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));
};

export const getMenuSidebar = (userMenus: UserMenu[]): UserSidebarMenu[] => {
  const menuPopulate: UserSidebarMenu[] = [];

  const menuNormalizer = (userMenu: UserMenu): UserSidebarMenu => {
    const children =
      (userMenu?.children || [])
        // TODO toogle this
        .filter((item) => item.is_selected && item.path)
        .map((menu) => menuNormalizer(menu)) || [];

    return {
      ...userMenu,
      title: userMenu.name,
      url:
        userMenu.code === "DASHBOARD"
          ? "/dashboard"
          : ((userMenu.path || "") as string),
      iconComponent: getIcon(userMenu.icon || ""),
      isActive: false,
      isChecked: false,
      children,
    };
  };

  // TODO toogle this
  userMenus.forEach((menu) => {
    if (menu.is_selected) {
      menuPopulate.push(menuNormalizer(menu));
    }
  });

  return menuPopulate;
};

export const getMenuPage = (menus: Menus[]): Menus[] => {
  const menuPopulate: Menus[] = [];

  const menuNormalizer = (menu: Menus): Menus | null => {
    const url = (menu.path || "") as string;
    const children =
      (menu.children || [])
        .map((child: Menus) => menuNormalizer(child))
        .filter((child): child is Menus => Boolean(child)) || [];

    if (isExcludedMenuPath(url)) return null;
    if (!url && children.length === 0) return null;

    return {
      ...menu,
      title: menu.name,
      url,
      iconComponent: getIcon(menu.icon || ""),
      isActive: false,
      isChecked: false,
      level: menu.level || 0,
      num_children: children.length,
      is_leave: children.length === 0,
      children,
    };
  };

  menus.forEach((menu) => {
    const normalized = menuNormalizer(menu);
    if (normalized) {
      menuPopulate.push(normalized);
    }
  });

  return menuPopulate;
};

export const blobToDataUrl = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(blob);
  });
};

export const blobToObjectUrl = (blob: Blob): string => {
  return URL.createObjectURL(blob);
};

export const getStringMultiSelect = (values: string[]): string => {
  if (!values || values.length === 0) return "";
  if (values.length < 3) return values.join(",");
  if (values.length >= 3)
    return `${values[0]}, ${values[1]}, and ${values.length - 2} more items`;
  return "";
};

export const getUserActionPage = (
  path: string,
  userMenus: UserMenu[],
): Record<string, boolean> => {
  const userMenuData = userMenus
    .flatMap((menu) =>
      (menu.children || []).length > 0 ? menu.children || [] : [menu],
    )
    .filter((menu) => menu.path === path);

  const userMenuActions =
    (userMenuData[0]?.selected_actions || "")
      .split(",")
      .map((item: string) => item.trim()) || [];

  return {
    isCanCreate: userMenuActions.includes(ENUM_ACTIONS.CREATE),
    isCanRead: userMenuActions.includes(ENUM_ACTIONS.VIEW),
    isCanDownload: userMenuActions.includes(ENUM_ACTIONS.DOWNLOAD),
  };
};

export const getUserActionRowData = (
  availableActions: string[],
): Record<string, boolean> => {
  const availableActionArray =
    availableActions.map((item) => item.trim()) || [];

  return {
    isCanCreate: availableActionArray.includes(ENUM_ACTIONS.CREATE),
    isCanRead: availableActionArray.includes(ENUM_ACTIONS.VIEW),
    isCanReadDetails: availableActionArray.includes(ENUM_ACTIONS.VIEW), // same use key 'view'
    isCanUpdate: availableActionArray.includes(ENUM_ACTIONS.EDIT),
    isCanDelete: availableActionArray.includes(ENUM_ACTIONS.DELETE),
    isCanApprove: availableActionArray.includes(ENUM_ACTIONS.APPROVE),
    isCanSubmit: availableActionArray.includes(ENUM_ACTIONS.SUBMIT),
    isCanReject: availableActionArray.includes(ENUM_ACTIONS.REJECT),
    isCanCancelCreate: availableActionArray.includes(
      ENUM_ACTIONS.CANCEL_CREATE,
    ),
    isCanCancelEdit: availableActionArray.includes(ENUM_ACTIONS.CANCEL_EDIT),
    isCanCancelDelete: availableActionArray.includes(
      ENUM_ACTIONS.CANCEL_DELETE,
    ),
    isCanMakerApprove: availableActionArray.includes(
      ENUM_ACTIONS.MAKER_APPROVE,
    ),
    isCanMakerReject: availableActionArray.includes(ENUM_ACTIONS.MAKER_REJECT),
    isCanCreateChild: availableActionArray.includes(ENUM_ACTIONS.CREATE_CHILD),
  };
};

export const copyToClipboard = (text: string) => {
  const fallbackCopy = () => {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "0";
      textarea.style.width = "1px";
      textarea.style.height = "1px";
      textarea.style.padding = "0";
      textarea.style.border = "none";
      textarea.style.outline = "none";
      textarea.style.boxShadow = "none";
      textarea.style.background = "transparent";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (successful) {
        toast.success("Copied to clipboard");
      } else {
        throw new Error("Copy command unsuccessful");
      }
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const hasClipboard =
    typeof navigator !== "undefined" && !!navigator.clipboard;
  const isSecure =
    typeof window !== "undefined" && (window.isSecureContext ?? false);

  if (hasClipboard && isSecure) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success("Copied to clipboard");
      })
      .catch(() => {
        fallbackCopy();
      });
  } else {
    fallbackCopy();
  }
};

export const isValidUrl = (str: string): boolean => {
  try {
    const url = new URL(str);
    return Boolean(url.protocol && url.host);
  } catch {
    return false;
  }
};
