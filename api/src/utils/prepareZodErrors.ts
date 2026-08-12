export default function prepareZodErrors(requiredMessage : string, invalidTypeMessage: string) {
    return (issue:any) => {
        if (issue.input === undefined) return requiredMessage;
        else return invalidTypeMessage;
    };
}
