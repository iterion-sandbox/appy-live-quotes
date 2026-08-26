// Stamp the build date into build-info.json so a deployed artifact reports
// when it was built without needing git (or any dependency) at runtime.
import { writeFileSync } from 'node:fs'

import { BUILD_INFO_PATH, normalizeBuildDate, readGitCommitDate } from '../src/build-info.js'

// Deliberately does NOT consult an existing build-info.json — re-reading the
// previous stamp would make every rebuild report the first build's date.
const buildDate =
  normalizeBuildDate(process.env.BUILD_DATE) ??
  normalizeBuildDate(readGitCommitDate()) ??
  new Date().toISOString()

writeFileSync(BUILD_INFO_PATH, `${JSON.stringify({ buildDate }, null, 2)}\n`)
console.log(`stamped build date ${buildDate}`)
