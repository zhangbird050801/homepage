export const config: Config = {
  title: "Birdy の 主页",
  author: "Birdy",
  avatar: "/birdy-icon.jpg",
  description: "I am Birdy.",
  links: [
    {
      name: "Blog",
      url: "https://birdyweb.top/",
      icon: "fa7-solid:blog",
    },
    {
      name: "Status",
      url: "https://komari.zhangbird.site/",
      icon: "mdi:server",
    },
    {
      name: "Github",
      url: "https://github.com/zhangbird050801",
      icon: "mdi:github",
    },
    {
      name: "GitStars",
      url: "https://gitstars.zhangbird.site/",
      icon: "mdi:star-outline",
    },
    {
      name: "Mail",
      url: "https://mail.birdyweb.top/",
      icon: "mdi:email-outline",
    },
    {
      name: "AstrBot",
      url: "https://astrbot.zhangbird.site/",
      icon: "mdi:robot-outline",
    },
    {
      name: "AI Chat",
      url: "https://chat.zhangbird.site/",
      icon: "mdi:chat-processing-outline",
    },
    {
      name: "Uptime",
      url: "https://uptime.zhangbird.site/",
      icon: "mdi:heart-pulse",
    },
    {
      name: "Wallos",
      url: "https://wallos.zhangbird.site/",
      icon: "mdi:calendar-clock-outline",
    },
    {
      name: "Vault",
      url: "https://vault.zhangbird.site/",
      icon: "mdi:shield-key-outline",
    },
    {
      name: "n8n",
      url: "https://n8n.zhangbird.site/",
      icon: "simple-icons:n8n",
    },
    {
      name: "SubBoost",
      url: "https://subboost.zhangbird.site/",
      icon: "mdi:rocket-launch-outline",
    },
  ],
  backDescription: "你好呀，欢迎来到我的小窝！",
  socials: [
    {
      name: "Github",
      url: "https://github.com/zhangbird050801",
      icon: "mdi:github",
    },
    {
      name: "Blog",
      url: "https://birdyweb.top/",
      icon: "fa7-solid:blog",
    },
  ],
  lightBackgrounds: ["/wallpaper.webp"],
  darkBackgrounds: ["/wallpaper.webp"],
  playlistIdWyy: "7761179667",
  appleMusicPlaylist: {
    name: "Jay Chou",
    url: "https://music.apple.com/cn/playlist/jay-chou/pl.u-V9D7v0Nu3mNoPjb",
  },
  tachies: [],
};
export interface Link {
  name: string;
  url: string;
  icon?: string;
  iconHtml?: string;
}

export interface Config {
  title: string;
  author: string;
  avatar: string;
  description: string;
  links: Link[];
  backDescription: string;
  socials: Link[];
  lightBackgrounds: string[];
  darkBackgrounds: string[];
  playlistIdWyy: string;
  appleMusicPlaylist?: {
    name: string;
    url: string;
  };
  tachies: string[];
}
