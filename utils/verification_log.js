import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";

export async function logToExcel({ userEmail, similarity, threshold, decision }) {
    const filePath = path.join(process.cwd(), "verification_log.xlsx");
    const workbook = new ExcelJS.Workbook();
    let sheet;

    if (fs.existsSync(filePath)) {
        // File exist hai → load karo
        
        await workbook.xlsx.readFile(filePath);
        sheet = workbook.getWorksheet("Logs");
        
    } else {
        // Nayi file banao
        sheet = workbook.addWorksheet("Logs");
        sheet.columns = [
            { header: "Timestamp", key: "time", width: 25 },
            { header: "User Email", key: "email", width: 30 },
            { header: "Similarity %", key: "sim", width: 15 },
            { header: "Threshold %", key: "thresh", width: 15 },
            { header: "Decision", key: "decision", width: 15 },
        ];
    }

    // ✅ Har bar ek nayi row add karo
    sheet.addRow({
        time: new Date().toISOString(),
        email: userEmail,
        sim: similarity,
        thresh: threshold,
        decision: decision,
    });

    // ✅ File save karo
    await workbook.xlsx.writeFile(filePath);
}
