import UserRole from "../constants/UserRole.constant";

type UserRoleType = typeof UserRole;
type UserRoleKeys = keyof UserRoleType;
type UserRoleValues = UserRoleType[UserRoleKeys];

export default UserRoleValues;
