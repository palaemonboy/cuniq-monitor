// Variables used by Scriptable.
// icon-color: red; icon-glyph: chart-bar;

// =============== 配置 ===============
const DATA_API_URL = 'https://www.cuniq.sg/gw/cuniq-intf/sgQuery/queryRegionFreeResources?=null'
const BALANCE_API_URL = 'https://www.cuniq.sg/gw/cuniq-intf/sgRemainbalanceQuery/query'
const LOGIN_API_URL = 'https://www.cuniq.sg/gw/auth/oauth/doLogin'

// 登录凭据配置
const LOGIN_CREDENTIALS = {
  username: "your-email-account",
  password: "your-password",
  opType: "1",
  pwdEncrypt: "1"
}

// Token缓存键名
const TOKEN_CACHE_KEY = 'cuniq_token_cache'

// =============== UI配置 - 参考ChinaUnicom_2024.js ===============
const SCALE = 1;
const ringStackSize = 65 * SCALE;
const ringTextSize = 14 * SCALE;
const feeTextSize = 21 * SCALE;
const textSize = 13 * SCALE;
const smallPadding = 10 * SCALE;
const padding = 10 * SCALE;
const cardSpacing = 4 * SCALE;

const canvSize = 178;
const canvWidth = 18;
const canvRadius = 80;

// 颜色配置
const flowColorHex = '#12A6E4';
const voiceColorHex = '#F86527';
const balanceColorHex = '#d7000f';

// =============== 主流程 ===============
// 获取有效的token
const authToken = await getValidToken()

const [dataResponse, balanceResponse] = await Promise.all([
  fetchDataUsage(authToken),
  fetchBalance(authToken)
])

const allData = dataResponse?.data?.baseInfo || []
const balanceData = balanceResponse?.data || {}

// 处理流量数据 - 获取所有流量业务
const dataUsage = allData.filter(x => x?.busiType === '流量业务')

// 按 countryName 分组并合并相同地区的流量数据
const groupedData = {}
dataUsage.forEach(item => {
  const countryName = item.countryName || '未知'
  if (!groupedData[countryName]) {
    groupedData[countryName] = []
  }
  groupedData[countryName].push(item)
})

// 合并每个地区的数据并映射
const dataItems = Object.keys(groupedData).map(countryName => {
  const regionData = groupedData[countryName]
  return mapDataItem(mergeSameRegionData(regionData, countryName))
})

// 处理话费数据
const balanceItem = mapBalanceItem(balanceData)

const updatedAt = dataResponse?.time || ''
const fam = config.widgetFamily || 'medium'

// 创建主widget
const widget = new ListWidget()
widget.backgroundColor = Color.dynamic(new Color('#ffffff'), new Color('#1c1c1e'))

if (fam === 'small') {
  await renderSmall(widget)
} else if (fam === 'medium') {
  await renderMedium(widget)
} else {
  await renderLarge(widget)
}

widget.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000)
Script.setWidget(widget)
if (config.runsInApp) {
  if (fam === 'large') await widget.presentLarge()
  else if (fam === 'small') await widget.presentSmall()
  else await widget.presentMedium()
}
Script.complete()

// =============== 渲染函数 - 参考ChinaUnicom_2024.js ===============

async function renderSmall(widget) {
  widget.setPadding(smallPadding, smallPadding, smallPadding, smallPadding)
  
  const bodyStack = widget.addStack()
  bodyStack.layoutVertically()
  
  // 话费卡片（带刷新时间）
  await createSmallCard(bodyStack, balanceItem, true, true)
  bodyStack.addSpacer(cardSpacing)
  
  // 流量卡片 - 显示所有流量数据
  for (let i = 0; i < dataItems.length; i++) {
    await createSmallCard(bodyStack, dataItems[i], false, false)
    if (i < dataItems.length - 1) {
      bodyStack.addSpacer(cardSpacing)
    }
  }
}

async function renderMedium(widget) {
  widget.setPadding(padding, padding, padding, padding)
  
  const canvas = makeCanvas()
  const bodyStack = widget.addStack()
  
  // 话费卡片
  await createMediumCard(canvas, bodyStack, balanceItem, balanceColorHex, true)
  bodyStack.addSpacer(padding)
  
  // 流量卡片 - 显示所有3个（新加坡、中港新、东南亚）
  for (let i = 0; i < Math.min(3, dataItems.length); i++) {
    await createMediumCard(canvas, bodyStack, dataItems[i], flowColorHex, false)
    if (i < Math.min(3, dataItems.length) - 1) {
      bodyStack.addSpacer(padding)
    }
  }
}

async function renderLarge(widget) {
  widget.setPadding(padding, padding, padding, padding)
  
  const canvas = makeCanvas()
  const bodyStack = widget.addStack()
  bodyStack.layoutVertically()
  
  // 第一行：话费（居中显示）
  const firstRow = bodyStack.addStack()
  firstRow.addSpacer() // 左边填充
  await createMediumCard(canvas, firstRow, balanceItem, balanceColorHex, true)
  firstRow.addSpacer() // 右边填充
  
  bodyStack.addSpacer(padding)
  
  // 第二行：3个流量数据卡片（新加坡、中港新、东南亚）
  const secondRow = bodyStack.addStack()
  for (let i = 0; i < Math.min(3, dataItems.length); i++) {
    await createMediumCard(canvas, secondRow, dataItems[i], flowColorHex, false)
    if (i < Math.min(3, dataItems.length) - 1) {
      secondRow.addSpacer(padding)
    }
  }
  
  // 如果有额外的流量数据，显示在第三行
  if (dataItems.length > 3) {
    bodyStack.addSpacer(padding)
    const thirdRow = bodyStack.addStack()
    for (let i = 3; i < Math.min(6, dataItems.length); i++) {
      await createMediumCard(canvas, thirdRow, dataItems[i], flowColorHex, false)
      if (i < Math.min(6, dataItems.length) - 1) {
        thirdRow.addSpacer(padding)
      }
    }
  }
}

// =============== UI组件函数 - 参考ChinaUnicom_2024.js ===============

async function createSmallCard(stack, data, isBalance, showTime = false) {
  const bg = new LinearGradient()
  bg.locations = [0, 1]
  bg.endPoint = new Point(1, 0)
  bg.colors = [
    new Color(data.iconColor.hex, 0.1),
    new Color(data.iconColor.hex, 0.03)
  ]
  
  const cardStack = stack.addStack()
  cardStack.layoutVertically()
  cardStack.setPadding(5, 10, 5, 10)
  cardStack.backgroundGradient = bg
  cardStack.cornerRadius = 12
  
  // 如果需要显示时间，添加在顶部
  if (showTime) {
    const timeRow = cardStack.addStack()
    timeRow.addSpacer()
    const updateIcon = SFSymbol.named('clock.arrow.circlepath')
    const updateImg = timeRow.addImage(updateIcon.image)
    updateImg.tintColor = data.iconColor
    updateImg.imageSize = new Size(7, 7)
    updateImg.imageOpacity = 0.4
    timeRow.addSpacer(2)
    const timeText = timeRow.addText(formatTime(new Date()))
    timeText.font = Font.systemFont(7)
    timeText.textColor = data.iconColor
    timeText.textOpacity = 0.4
    cardStack.addSpacer(1)
  }
  
  const rowStack = cardStack.addStack()
  rowStack.centerAlignContent()
  
  const leftStack = rowStack.addStack()
  leftStack.layoutVertically()
  
  const titleStack = leftStack.addStack()
  const title = titleStack.addText(data.title)
  
  const balanceStack = leftStack.addStack()
  balanceStack.centerAlignContent()
  
  let balance
  if (isBalance) {
    balance = balanceStack.addText(`${data.number} 元`)
    balance.font = Font.semiboldRoundedSystemFont(12 * SCALE)
  } else {
    balance = balanceStack.addText(`${data.number} ${data.unit}`)
    balance.font = Font.semiboldRoundedSystemFont(11 * SCALE)
  }
  title.textOpacity = 0.5
  title.font = Font.mediumSystemFont(9 * SCALE)
  title.textColor = data.iconColor
  balance.textColor = data.iconColor
  
  rowStack.addSpacer()
  
  // 图标
  const icon = SFSymbol.named(data.icon) || SFSymbol.named('phone.fill')
  icon.applyHeavyWeight()
  const iconImage = rowStack.addImage(icon.image)
  iconImage.imageSize = new Size(20 * SCALE, 20 * SCALE)
  iconImage.tintColor = data.iconColor
}

async function createMediumCard(canvas, stack, data, color, isBalance) {
  const bg = new LinearGradient()
  bg.locations = [0, 1]
  bg.colors = [
    new Color(color, 0.03),
    new Color(color, 0.1)
  ]
  
  const dataStack = stack.addStack()
  dataStack.backgroundGradient = bg
  dataStack.cornerRadius = 15
  dataStack.layoutVertically()
  dataStack.addSpacer()

  const topStack = dataStack.addStack()
  topStack.addSpacer()
  
  if (isBalance) {
    // 话费卡片 - 显示图标
    dataStack.addSpacer(5)
    const iconStack = dataStack.addStack()
    iconStack.addSpacer()
    iconStack.centerAlignContent()
    
    const icon = SFSymbol.named(data.icon) || SFSymbol.named('phone.fill')
    icon.applyHeavyWeight()
    const iconImg = iconStack.addImage(icon.image)
    iconImg.tintColor = new Color(color)
    iconImg.imageSize = new Size(30, 30)
    iconStack.addSpacer()
    
    // 更新时间
    dataStack.addSpacer(5)
    const updateStack = dataStack.addStack()
    updateStack.addSpacer()
    updateStack.centerAlignContent()
    const updataIcon = SFSymbol.named('arrow.2.circlepath')
    updataIcon.applyHeavyWeight()
    const updateImg = updateStack.addImage(updataIcon.image)
    updateImg.tintColor = new Color(color, 0.6)
    updateImg.imageSize = new Size(10, 10)
    updateStack.addSpacer(3)
    const updateText = updateStack.addText(formatTime(new Date()))
    updateText.font = Font.mediumSystemFont(10)
    updateText.textColor = new Color(color, 0.6)
    updateStack.addSpacer()
  } else {
    // 流量卡片 - 显示圆形进度条
    await createProgressRing(canvas, topStack, data)
  }
  
  topStack.addSpacer()
  dataStack.addSpacer()

  const numberStack = dataStack.addStack()
  numberStack.addSpacer()
  
  let number
  if (isBalance) {
    number = numberStack.addText(`${data.number} 元`)
    number.font = Font.semiboldSystemFont(12) // Match data usage font size to prevent line wrapping for large amounts
  } else {
    number = numberStack.addText(`${data.number} ${data.unit}`)
    number.font = Font.semiboldSystemFont(12) // Reduce font size for data usage to prevent line wrapping
  }
  numberStack.addSpacer()
  dataStack.addSpacer(3)

  const titleStack = dataStack.addStack()
  titleStack.addSpacer()
  const title = titleStack.addText(data.title)
  title.font = Font.mediumSystemFont(11)
  title.textOpacity = 0.7
  titleStack.addSpacer()

  dataStack.addSpacer(15)
  
  title.textColor = new Color(color)
  number.textColor = new Color(color)
}

async function createProgressRing(canvas, stack, data) {
  const canvaStack = stack.addStack()
  canvaStack.layoutVertically()
  
  // 绘制圆形进度条
  drawArc(canvas, data.percent * 3.6, data.FGColor, data.BGColor)
  canvaStack.size = new Size(ringStackSize, ringStackSize)
  canvaStack.backgroundImage = canvas.getImage()
  
  // 圆环内容
  addRingContent(canvaStack, data)
}

function addRingContent(stack, data) {
  const rowIcon = stack.addStack()
  rowIcon.addSpacer()
  const icon = SFSymbol.named(data.icon) || SFSymbol.named('phone.fill')
  icon.applyHeavyWeight()
  const iconElement = rowIcon.addImage(icon.image)
  iconElement.tintColor = data.FGColor
  iconElement.imageSize = new Size(12, 12)
  iconElement.imageOpacity = 0.7
  rowIcon.addSpacer()

  stack.addSpacer(1)

  const rowNumber = stack.addStack()
  rowNumber.addSpacer()
  const number = rowNumber.addText(`${data.percent.toFixed(1)}`)
  number.font = Font.systemFont(ringTextSize - 2)
  rowNumber.addSpacer()

  const rowUnit = stack.addStack()
  rowUnit.addSpacer()
  const unit = rowUnit.addText('%')
  unit.font = Font.boldSystemFont(8)
  unit.textOpacity = 0.5
  rowUnit.addSpacer()

  unit.textColor = data.FGColor
  number.textColor = data.FGColor
}

// =============== 绘图函数 - 参考ChinaUnicom_2024.js ===============

function makeCanvas(w = canvSize, h = canvSize) {
  const canvas = new DrawContext()
  canvas.opaque = false
  canvas.respectScreenScale = true
  canvas.size = new Size(w, h)
  return canvas
}

function sinDeg(deg) {
  return Math.sin((deg * Math.PI) / 180)
}

function cosDeg(deg) {
  return Math.cos((deg * Math.PI) / 180)
}

function drawArc(canvas, deg, fillColor, strokeColor) {
  let ctr = new Point(canvSize / 2, canvSize / 2)
  let bgx = ctr.x - canvRadius
  let bgy = ctr.y - canvRadius
  let bgd = 2 * canvRadius
  let bgr = new Rect(bgx, bgy, bgd, bgd)

  canvas.setStrokeColor(strokeColor)
  canvas.setLineWidth(canvWidth)
  canvas.strokeEllipse(bgr)

  for (let t = 0; t < deg; t++) {
    let rect_x = ctr.x + canvRadius * sinDeg(t) - canvWidth / 2
    let rect_y = ctr.y - canvRadius * cosDeg(t) - canvWidth / 2
    let rect_r = new Rect(rect_x, rect_y, canvWidth, canvWidth)
    canvas.setFillColor(fillColor)
    canvas.setStrokeColor(strokeColor)
    canvas.fillEllipse(rect_r)
  }
}

// =============== 数据映射 ===============

// 映射话费数据
function mapBalanceItem(balanceData) {
  const amount = toNum(balanceData.remainBalance) || 0
  return {
    title: '剩余话费',
    number: amount.toFixed(2),
    unit: '元',
    icon: 'wallet.bifold',
    iconColor: new Color(balanceColorHex),
    FGColor: new Color(balanceColorHex),
    BGColor: new Color(balanceColorHex, 0.2),
    percent: 100 // 话费不显示百分比
  }
}

// 映射流量数据
function mapDataItem(item) {
  const total = toNum(item.value)
  const used = toNum(item.used)
  const remain = toNum(item.remained)
  const unit = (item.unit || 'GB').trim()
  
  const remainPercentage = total > 0 ? (remain / total) * 100 : 0
  
  return {
    title: item.countryName || '剩余流量',
    number: remain.toFixed(1),
    unit: unit,
    icon: 'antenna.radiowaves.left.and.right',
    iconColor: new Color(flowColorHex),
    FGColor: new Color(flowColorHex),
    BGColor: new Color(flowColorHex, 0.2),
    percent: remainPercentage
  }
}

// =============== Token管理 ===============

// 获取有效的token
async function getValidToken() {
  try {
    // 尝试从缓存获取token
    const cachedToken = getCachedToken()
    if (cachedToken && !isTokenExpired(cachedToken.expires_time)) {
      console.log('Using cached token')
      return `Bearer ${cachedToken.token}`
    }
    
    // 缓存的token无效或过期，获取新token
    console.log('Getting new token')
    const newToken = await loginAndGetToken()
    if (newToken) {
      cacheToken(newToken)
      return `Bearer ${newToken.token}`
    }
    
    throw new Error('Failed to get valid token')
  } catch (e) {
    console.error('Token management error:', e)
    throw e
  }
}

// 从缓存获取token
function getCachedToken() {
  try {
    const cached = Keychain.get(TOKEN_CACHE_KEY)
    return cached ? JSON.parse(cached) : null
  } catch (e) {
    console.error('Failed to get cached token:', e)
    return null
  }
}

// 缓存token
function cacheToken(tokenData) {
  try {
    Keychain.set(TOKEN_CACHE_KEY, JSON.stringify(tokenData))
    console.log('Token cached successfully')
  } catch (e) {
    console.error('Failed to cache token:', e)
  }
}

// 检查token是否过期
function isTokenExpired(expiresTime) {
  try {
    const expireDate = new Date(expiresTime)
    const now = new Date()
    // 提前5分钟刷新token
    const bufferTime = 5 * 60 * 1000
    return (expireDate.getTime() - bufferTime) <= now.getTime()
  } catch (e) {
    console.error('Failed to check token expiry:', e)
    return true // 如果无法解析时间，认为已过期
  }
}

// 登录获取新token
async function loginAndGetToken() {
  try {
    const req = new Request(LOGIN_API_URL)
    req.method = 'POST'
    req.timeoutInterval = 15
    req.headers = {
      'Content-Type': 'application/json'
    }
    req.body = JSON.stringify(LOGIN_CREDENTIALS)
    
    const json = await req.loadJSON()
    if (!json || json.status !== 200 || json.success !== true) {
      throw new Error(`Login failed: ${json?.msg || 'Unknown error'}`)
    }
    
    return json.data
  } catch (e) {
    console.error('Login request failed:', e)
    throw e
  }
}

// 刷新token并重试
async function refreshTokenAndRetry() {
  try {
    // 清除旧的缓存token
    Keychain.remove(TOKEN_CACHE_KEY)
    
    // 获取新token
    const newToken = await loginAndGetToken()
    if (newToken) {
      cacheToken(newToken)
      return `Bearer ${newToken.token}`
    }
    
    throw new Error('Failed to refresh token')
  } catch (e) {
    console.error('Token refresh failed:', e)
    throw e
  }
}

// =============== 数据获取 ===============

// 获取流量数据
async function fetchDataUsage(authToken) {
  try {
    const req = new Request(DATA_API_URL)
    req.method = 'GET'
    req.timeoutInterval = 15
    req.headers = {
      'Authorization': authToken,
      'accept-language': 'zh-CN,zh;q=0.9',
      'lang': 'zh_CN'
    }
    const json = await req.loadJSON()
    
    // 检查是否是token无效错误
    if (json && json.error === 'invalid_token') {
      throw new Error('INVALID_TOKEN')
    }
    
    if (!json || json.status !== 200 || json.success !== true) {
      throw new Error('流量数据接口异常')
    }
    return json
  } catch (e) {
    if (e.message === 'INVALID_TOKEN') {
      // Token无效，尝试刷新token并重试
      console.log('Token invalid, refreshing and retrying...')
      const newToken = await refreshTokenAndRetry()
      return await fetchDataUsage(newToken)
    }
    console.error('获取流量数据失败：', e)
    return { data:{ baseInfo:[] }, time:'' }
  }
}

// 获取话费余额
async function fetchBalance(authToken) {
  try {
    const req = new Request(BALANCE_API_URL)
    req.method = 'GET'
    req.timeoutInterval = 15
    req.headers = {
      'Authorization': authToken,
      'accept-language': 'zh-CN,zh;q=0.9',
      'lang': 'zh_CN'
    }
    const json = await req.loadJSON()
    
    // 检查是否是token无效错误
    if (json && json.error === 'invalid_token') {
      throw new Error('INVALID_TOKEN')
    }
    
    if (!json || json.status !== 200 || json.success !== true) {
      throw new Error('话费接口异常')
    }
    return json
  } catch (e) {
    if (e.message === 'INVALID_TOKEN') {
      // Token无效，尝试刷新token并重试
      console.log('Token invalid, refreshing and retrying...')
      const newToken = await refreshTokenAndRetry()
      return await fetchBalance(newToken)
    }
    console.error('获取话费数据失败：', e)
    return { data:{ remainBalance: '0.00' }, time:'' }
  }
}

// =============== 辅助函数 ===============

// 合并同地区的流量数据
function mergeSameRegionData(dataArray, regionName) {
  if (!dataArray || dataArray.length === 0) return null
  
  if (dataArray.length === 1) {
    // 只有一个数据项，直接返回但修改显示名称
    const item = { ...dataArray[0] }
    item.countryName = regionName
    return item
  }
  
  // 多个数据项，合并计算
  let totalValue = 0
  let totalUsed = 0
  let totalRemained = 0
  let unit = 'GB'
  
  dataArray.forEach(item => {
    totalValue += toNum(item.value)
    totalUsed += toNum(item.used)
    totalRemained += toNum(item.remained)
    unit = item.unit || 'GB'
  })
  
  // 创建合并后的数据项
  return {
    ...dataArray[0], // 继承第一个项的其他属性
    countryName: regionName,
    value: totalValue.toString(),
    used: totalUsed.toString(),
    remained: totalRemained.toString(),
    unit: unit
  }
}

// 格式化时间
function formatTime(date) {
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

// 数字转换函数
function toNum(v) { 
  if (v == null) return 0
  const x = Number(String(v).replace(/,/g, ''))
  return isFinite(x) ? x : 0 
}
