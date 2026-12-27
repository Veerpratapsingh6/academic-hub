require("dotenv").config()

const express = require("express")
const helmet = require("helmet")
const { createProxyMiddleware } = require("http-proxy-middleware")

const app = express()

const PORT = Number(process.env.PORT || 3001)
const HOST = process.env.HOST || "127.0.0.1"
const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000"

app.disable("x-powered-by")

app.use(helmet())

app.get("/health", (req, res) => {
  res.json({ status: "ok" })
})

app.use(
  "/api",
  createProxyMiddleware({
    target: BACKEND_URL,
    changeOrigin: true,
    pathRewrite: {
      "^/api": ""
    },
    on: {
      error: (error, req, res) => {
        console.error("BFF proxy error:", error.message)

        if (!res.headersSent) {
          res.status(502).json({
            detail: "Backend service unavailable"
          })
        }
      }
    }
  })
)

app.listen(PORT, HOST, () => {
  console.log(`BFF running at http://${HOST}:${PORT}`)
  console.log(`Backend target: ${BACKEND_URL}`)
})
