import { ExamParameterForm } from '../ExamParameterForm'

export default function ExamParameterFormExample() {
  return (
    <div className="p-6">
      <ExamParameterForm 
        onSubmit={(data) => console.log('Form submitted:', data)}
      />
    </div>
  )
}
