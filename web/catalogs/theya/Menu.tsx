// Menu on a phone: Theya's bottom navigation — an icon and a label for each
// of the app's screens, and a group (MenuGroup) as one tab that opens the
// list of its screens (the rider's Account: profile, payment, places,
// notifications, help, calls). The tab of the open screen is marked.
import { useState, type ReactNode } from "react";
import { BottomNav, BottomNavItem } from "@theya/shadcn/ui/bottom-nav";
import { Button } from "@theya/shadcn/ui/button";
import { ListItem } from "@theya/shadcn/ui/list-item";
import { Bell, ChatBubbleQuestion, Clock, CreditCard, MapPin, Map as MapIcon, NavArrowRight, Phone, User, Xmark } from "iconoir-react";
import { useScreen, type Item } from "@reasonr/runtime";
import { InApp } from "./ui";
import type { MenuProps } from "../../types";

/** The icons of the rider app's screens and groups. */
const icons: Record<string, ReactNode> = {
  "Booking.RiderHome": <MapIcon />,
  "Booking.RiderActivity": <Clock />,
  "Riders.RiderAccount": <User />,
  "Payments.RiderCards": <CreditCard />,
  "Riders.RiderPlaces": <MapPin />,
  "Messaging.RiderNotifications": <Bell />,
  "Messaging.RiderHelp": <ChatBubbleQuestion />,
  "Telephony.RiderCall": <Phone />,
};

/** The screen of the address: /ui/<app>/<screen>; none on the app's start. */
function current(): string {
  return decodeURIComponent(location.pathname.replace(/^\/ui\/?/, "").split("/")[1] ?? "");
}

export default function Menu({ children }: MenuProps) {
  const env = useScreen();
  const [hub, setHub] = useState<Item | null>(null);
  const tabs = children ?? [];
  const first = tabs.find((t) => t.screen)?.screen;
  const open = current() || first;
  const go = (screen: string) => {
    setHub(null);
    env.navigate(screen, {});
  };
  return (
    <>
      {hub && (
        <div className="bg-[var(--color-bg-surface-bg-surface)] fixed inset-x-0 top-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[480px] overflow-y-auto" role="dialog" aria-label={hub.label}>
          <div className="flex items-center justify-between px-4 pt-6 pb-2">
            <h1 className="text-heading-l">{hub.label}</h1>
            <Button appearance="ghost" iconOnly aria-label="Close" onClick={() => setHub(null)}>
              <Xmark />
            </Button>
          </div>
          {(hub.items ?? []).filter((it) => it.screen).map((it) => (
            <InApp key={it.key} go={() => go(it.screen!)}>
              <ListItem
                href={env.href(it.screen!, {})}
                data-rr={"link:" + it.screen}
                interactive
                leading={icons[it.screen!]}
                title={it.label ?? it.screen}
                trailing={<NavArrowRight className="text-[var(--color-text-text-subtle)]" />}
              />
            </InApp>
          ))}
        </div>
      )}
      <BottomNav aria-label="Main">
        {tabs.map((it) => {
          if (it.items) {
            const inside = it.items.some((x) => x.screen === open);
            return (
              <BottomNavItem
                key={it.key}
                icon={<User />}
                label={it.label ?? ""}
                active={!!hub || inside}
                href="#"
                data-rr={"group:" + (it.label ?? it.key)}
                onClick={(e) => {
                  e.preventDefault();
                  setHub(hub ? null : it);
                }}
              />
            );
          }
          if (!it.screen) return null;
          return (
            <BottomNavItem
              key={it.key}
              icon={icons[it.screen] ?? <span className="size-2 rounded-full bg-current" />}
              label={it.label ?? it.screen}
              active={!hub && open === it.screen}
              href={env.href(it.screen, {})}
              data-rr={"link:" + it.screen}
              onClick={(e) => {
                e.preventDefault();
                go(it.screen!);
              }}
            />
          );
        })}
      </BottomNav>
    </>
  );
}
