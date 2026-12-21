// Anyone who helped make a course must say so before applying for the job it teaches.
export default function Declare({ courses, checked, onChange }) {
  return (
    <label className="agree">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>I helped make {courses.map((c) => `“${c.title}”`).join(' and ')}, which {courses.length > 1 ? 'teach' : 'teaches'} this job. The company will see this. If I am the expert, someone else will check the final projects.</span>
    </label>
  )
}
