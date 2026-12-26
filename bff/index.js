
const express = require("express")
const helmet = require("helmet")
const { createProxyMiddleware } = require("http-proxy-middleware")

const app = express()

app.disable("x-powered-by")

app.use(helmet())

app.get("/health", (req, res) => {
  res.json({ status: "ok" })
})

app.use(
  "/api",
  createProxyMiddleware({
    target: "http://127.0.0.1:8000",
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

app.listen(3001, "127.0.0.1", () => {
  console.log("BFF running at http://127.0.0.1:3001")
})
