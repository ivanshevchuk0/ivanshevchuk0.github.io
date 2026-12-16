import {defineConfig} from '@playwright/test'
export default defineConfig({
  testDir:'tests', workers:2,
  webServer:{command:'python3 -m http.server 4811 --directory dist --bind 127.0.0.1',url:'http://127.0.0.1:4811',stderr:'ignore'},
  use:{baseURL:'http://127.0.0.1:4811',channel:process.env.TEST_CHANNEL},
  projects:[{name:'desktop',use:{viewport:{width:1440,height:960}}},{name:'mobile',use:{viewport:{width:375,height:812},colorScheme:'dark'}}]
})
