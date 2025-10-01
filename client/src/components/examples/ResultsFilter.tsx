import { ResultsFilter } from '../ResultsFilter'

export default function ResultsFilterExample() {
  return (
    <div className="p-6">
      <ResultsFilter 
        onFilter={(filters) => console.log('Filters applied:', filters)}
        onReset={() => console.log('Filters reset')}
      />
    </div>
  )
}
