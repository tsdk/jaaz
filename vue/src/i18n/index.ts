import { createI18n } from 'vue-i18n'

import commonEn from './locales/en/common.json'
import homeEn from './locales/en/home.json'
import canvasEn from './locales/en/canvas.json'
import chatEn from './locales/en/chat.json'
import settingsEn from './locales/en/settings.json'

import commonZh from './locales/zh-CN/common.json'
import homeZh from './locales/zh-CN/home.json'
import canvasZh from './locales/zh-CN/canvas.json'
import chatZh from './locales/zh-CN/chat.json'
import settingsZh from './locales/zh-CN/settings.json'

export const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('language') || 'zh-CN',
  fallbackLocale: 'en',
  messages: {
    en: {
      common: commonEn,
      home: homeEn,
      canvas: canvasEn,
      chat: chatEn,
      settings: settingsEn,
    },
    'zh-CN': {
      common: commonZh,
      home: homeZh,
      canvas: canvasZh,
      chat: chatZh,
      settings: settingsZh,
    },
  },
  missingWarn: false,
  fallbackWarn: false,
})
