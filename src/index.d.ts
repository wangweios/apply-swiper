import { DefineComponent, Plugin } from 'vue';

export interface ApplySwiperProps {
  items: any[];
  cardWidth?: string;
  gap?: string;
  startMargin?: string;
  endMargin?: string;
  current?: number;
}

export interface ApplySwiperEmits {
  (e: 'change', index: number): void;
}

export interface ApplySwiperSlots {
  default: (props: { item: any; index: number }) => any;
}

export const ApplySwiper: DefineComponent<ApplySwiperProps, {}, {}, {}, {}, {}, {}, ApplySwiperEmits, string, {}, string, ApplySwiperSlots>;

declare const plugin: Plugin;
export default plugin;
