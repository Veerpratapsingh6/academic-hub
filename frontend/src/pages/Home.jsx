
import { useState, useEffect } from "react"
import api from "../api"

function Home() {

  const [stats, setStats] = useState({
    resources: 0,
    students: 0,
    departments: 0
  })

  useEffect(() => {
    api.get("/home/stats")
      .then((response) => {
        setStats(response.data)
      })
      .catch((error) => {
        console.error("Failed to load home stats:", error)
      })
  }, [])

  const statCards = [
    {
      title: "Academic Resources",
      value: stats.resources,
      description: "Learning materials shared by students",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        </svg>
      ),
      color: "bg-blue-50 text-blue-600",
      accent: "from-blue-500 to-blue-600"
    },
    {
      title: "Students",
      value: stats.students,
      description: "Growing academic community",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      color: "bg-indigo-50 text-indigo-600",
      accent: "from-indigo-500 to-indigo-600"
    },
    {
      title: "Departments",
      value: stats.departments,
      description: "Academic departments connected",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 10 9-7 9 7" />
          <path d="M4 10v10h16V10" />
          <path d="M9 20v-6h6v6" />
        </svg>
      ),
      color: "bg-violet-50 text-violet-600",
      accent: "from-violet-500 to-violet-600"
    }
  ]

  return (
    <div className="space-y-7">

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-100 px-6 py-10 shadow-sm sm:px-10 sm:py-14">

        <div className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="absolute -bottom-28 -left-16 -z-10 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />

        <div className="relative max-w-3xl">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-wider text-blue-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            WELCOME TO ACADEMIC HUB
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Learn. Share.
            <span className="block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Grow Together.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
            Academic Hub is a platform where students can discover,
            organize and share useful academic resources. Learn from
            your community and grow together.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-white bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
              <span className="text-blue-600">✓</span>
              Discover Resources
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
              <span className="text-blue-600">✓</span>
              Learn Together
            </div>
          </div>

        </div>

        <div className="pointer-events-none absolute -bottom-8 -right-5 hidden opacity-[0.06] sm:block">
          <svg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
          </svg>
        </div>

      </section>

      {/* Statistics Section */}
      <section>

        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Academic Hub at a Glance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore our growing academic community.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {statCards.map((stat) => (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >

              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.accent}`} />

              <div className="flex items-start justify-between gap-4">

                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color} transition duration-300 group-hover:scale-110`}>
                  {stat.icon}
                </div>

              </div>

              <p className="mt-4 text-xs leading-5 text-slate-500">
                {stat.description}
              </p>

            </div>
          ))}

        </div>

      </section>

    </div>
  )
}

export default Home
