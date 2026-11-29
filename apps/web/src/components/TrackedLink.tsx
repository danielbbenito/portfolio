"use client";

import Link from "next/link";
import { track, type AnalyticsEvent, type AnalyticsEvents } from "@/lib/analytics";

type Props<E extends AnalyticsEvent> = React.ComponentProps<"a"> & {
  href: string;
  event: E;
  eventProps: AnalyticsEvents[E];
};

// A link that sends an analytics event when clicked. Internal pages use Next's <Link>;
// files (e.g. the résumé PDF) and external sites use a plain <a>.
export function TrackedLink<E extends AnalyticsEvent>({ href, event, eventProps, onClick, ...rest }: Props<E>) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    track(event, eventProps);
    onClick?.(e);
  };
  const isPage = href.startsWith("/") && !/\.\w+$/.test(href);
  if (isPage) return <Link href={href} onClick={handleClick} {...rest} />;
  return <a href={href} onClick={handleClick} {...rest} />;
}
