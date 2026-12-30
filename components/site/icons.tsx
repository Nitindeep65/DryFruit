import type { SVGProps } from "react";

/**
 * Small line drawings of what the shop sells. They match lucide (24px grid,
 * round ends), which has no almond, walnut, cashew or chinar leaf.
 */
type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const AlmondIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 2.5c3.900 3.300 6.200 7 6.200 11.100A6.200 7 0 0 1 12 21.500a6.200 7 0 0 1-6.200-7.900C5.800 9.500 8.100 5.800 12 2.500Z" />
    <path d="M12 7v10.500M9 10.500c-.500 2-.400 4 .200 6M15 10.500c.500 2 .400 4-.200 6" />
  </Icon>
);

export const WalnutIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 3c5 0 8.500 3.800 8.500 9S17 21 12 21s-8.500-3.800-8.500-9S7 3 12 3Z" />
    <path d="M12 3v18M9 6.500c-2.500.800-1.200 2.900-3 3.700M9.200 11c-2.200.300-1.200 2.500-3.200 3M9 15c-1.500.200-1.300 1.800-1.500 2.700M15 6.500c2.500.800 1.200 2.900 3 3.700M14.800 11c2.200.300 1.200 2.500 3.200 3M15 15c1.500.200 1.300 1.800 1.500 2.700" />
  </Icon>
);

export const ApricotIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 7.500c4.800-1.800 8.500 1 8.500 5.500S17 21 12 21s-8.500-3.500-8.500-8S7.200 5.700 12 7.500Z" />
    <path d="M12 7.500c-1.700 3-1.700 8 .5 11M12 7.500c0-1.800.8-3.500 2.300-4.500M14.300 3c2-.4 3.700.2 4.700 1.700-1.700.9-3.400.5-4.700-1.700Z" />
  </Icon>
);

export const HoneyIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 6.500h12M7 3.500h10v3H7zM6.500 6.500C5 8 4.500 9.500 4.500 11.500V18A2.500 2.500 0 0 0 7 20.500h10a2.500 2.500 0 0 0 2.500-2.500v-6.500c0-2-.5-3.500-2-5" />
    <path d="M4.500 12.500c2.500-1.500 4.500 1.500 7.500 0s5-1.500 7.500 0" />
  </Icon>
);

export const GiftBoxIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 9.500h16V20H4zM3 6.500h18v3H3zM12 6.500V20M12 6.500C10 6.500 7.500 5.700 7.500 4.200 7.500 3 9 2.500 10 3.200c1.200.8 2 2 2 3.300ZM12 6.500c2 0 4.500-.8 4.500-2.300 0-1.200-1.500-1.700-2.500-1-1.200.8-2 2-2 3.300Z" />
  </Icon>
);

/** The maple-like chinar, the tree every Kashmiri street and shawl shows. */
export const ChinarIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 2.500 14 7l3.500-1.500-.5 4 4.500.5-3 3 2 2.500-4 .5.5 3-5-2-5 2 .5-3-4-.5 2-2.500-3-3L7 9.500l-.500-4L10 7l2-4.500ZM12 9v12.500M12 14l3-2.500M12 14l-3-2.500" />
  </Icon>
);

export const groupIcons: Record<string, (props: IconProps) => React.JSX.Element> = {
  nuts: AlmondIcon,
  "dried-fruits": ApricotIcon,
  mixes: HoneyIcon,
  "gift-boxes": GiftBoxIcon,
  seeds: ChinarIcon,
  "nut-butters": HoneyIcon,
};
