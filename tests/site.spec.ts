import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {readFileSync} from 'node:fs'
const paths=[...readFileSync('dist/sitemap-0.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
for(const path of paths)test(path,async({page},info)=>{
  const errors:string[]=[]
  page.on('pageerror',err=>errors.push(err.message))
  expect((await page.goto(path))?.ok()).toBe(true)
  await page.evaluate(()=>document.fonts.ready)
  if(path==='/'||path==='/projects/visionlab/')await page.screenshot({path:info.outputPath('preview.png'),fullPage:true})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])).toEqual([])
  expect(errors).toEqual([])
})
test('navigate from case study to article and author',async({page})=>{
  await page.goto('/')
  const theme=page.locator('#theme')
  await theme.click()
  const color=await page.locator('html').getAttribute('data-theme')
  await page.locator('a.row').first().click()
  await page.getByText('Why the checksum alone can miss errors').click()
  await page.locator('.byline a').click()
  await expect(page).toHaveURL(/about\/$/)
  await expect(page.locator('html')).toHaveAttribute('data-theme',color!)
  await expect(page.locator('.bio img')).toBeVisible()
  await expect(page.locator('#contact a').first()).toHaveAttribute('href',/7b3484342/)
})
