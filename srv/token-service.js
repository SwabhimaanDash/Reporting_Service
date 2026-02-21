const cds = require('@sap/cds')
const axios = require('axios')

let cachedToken = null
let tokenExpiryTime = null

module.exports = cds.service.impl(function () {

  this.on('getToken', async () => {

    const now = Date.now()

    if (cachedToken && tokenExpiryTime && now < tokenExpiryTime) {
      return cachedToken
    }

    const AUTH_URL = 'https://auth.company.com/oauth/token'

    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: 'YOUR_CLIENT_ID',
      client_secret: 'YOUR_CLIENT_SECRET'
    })

    const response = await axios.post(
      AUTH_URL,
      body.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    )

    cachedToken = response.data.access_token
    const expiresIn = response.data.expires_in || 3600
    tokenExpiryTime = Date.now() + (expiresIn - 60) * 1000

    return cachedToken
  })
})