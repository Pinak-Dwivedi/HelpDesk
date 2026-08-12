import TicketStatus from "../constants/TicketStatus.constant";

type TicketStatusType = typeof TicketStatus;
type TicketStatusKeys = keyof TicketStatusType;
type TicketStatusValues = TicketStatusType[TicketStatusKeys];

export default TicketStatusValues;
