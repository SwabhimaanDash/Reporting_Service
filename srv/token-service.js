const cds = require('@sap/cds')
const axios = require('axios')

let cachedToken = null
let tokenExpiryTime = null

module.exports = cds.service.impl(function () {

  this.on('getToken', async (req) => {

    const { userName, password } = req.data

    if (!userName || !password) {
      req.reject(400, 'userName and password are required')
    }

    const now = Date.now()

    if (cachedToken && tokenExpiryTime && now < tokenExpiryTime) {
      return cachedToken
    }

    const AUTH_URL = 'https://wddfx.jnj.com/biprws/logon/long'

    const payload = {
      auth: 'secEnterprise',
      userName,
      password,
      clientType: ''
    }

    let response
    try {
      response = await axios.post(AUTH_URL, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })
    } catch (err) {
      console.error('BI Login failed:', err.response?.data || err.message)
      req.reject(401, 'Authentication failed with BI Platform')
    }

    const logonToken = response.data?.logonToken

    if (!logonToken) {
      req.reject(500, 'No logonToken returned from BI Platform')
    }

    cachedToken = logonToken
    return logonToken
  })
})