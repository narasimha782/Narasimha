import { TopBar } from '../../components/ui';
import { TimetableCard, HolidaysCard } from '../../components/TimetableCard';
export default function Schedule(){return <div className="scroll dashboard"><TopBar title="My schedule"/><TimetableCard/><HolidaysCard/></div>}
