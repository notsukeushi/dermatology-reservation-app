import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'reservations.json');

// GETリクエスト（データをちょうだい、というお願い）を受け取る関数
export async function GET() {
  try {
    // ファイルが存在するかチェック
    if (!fs.existsSync(dataFilePath)) {
      // まだ予約が1件もない場合は空の配列を返す
      return NextResponse.json([]);
    }

    // ファイルからデータを読み込む
    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    const reservations = JSON.parse(fileData);

    // 読み込んだデータをフロントエンドに返す
    return NextResponse.json(reservations);
    
  } catch (error) {
    console.error('予約データの読み込み中にエラーが発生しました:', error);
    return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 });
  }
}

// （POST関数はそのまま残しておきます）
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    let reservations = [];
    if (fs.existsSync(dataFilePath)) {
      const fileData = fs.readFileSync(dataFilePath, 'utf8');
      reservations = JSON.parse(fileData);
    }

    const newReservation = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...body
    };

    reservations.push(newReservation);
    fs.writeFileSync(dataFilePath, JSON.stringify(reservations, null, 2));

    return NextResponse.json({ success: true, reservation: newReservation });
    
  } catch (error) {
    return NextResponse.json({ success: false, error: '保存に失敗しました' }, { status: 500 });
  }
}

// DELETEリクエスト（データを消して、というお願い）を受け取る関数
export async function DELETE(request: Request) {
  try {
    // フロントエンドから送られてきた削除したいIDを受け取る
    const { id } = await request.json();
    
    if (!fs.existsSync(dataFilePath)) {
      return NextResponse.json({ success: false, error: 'データがありません' }, { status: 404 });
    }

    // ファイルからデータを読み込む
    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    let reservations = JSON.parse(fileData);

    // 指定されたID「以外」の予約だけを残す（＝指定されたIDの予約を削除する）
    reservations = reservations.filter((res: any) => res.id !== id);

    // 削除後のデータをファイルに書き込んで保存
    fs.writeFileSync(dataFilePath, JSON.stringify(reservations, null, 2));

    // 成功したことをフロントエンドに伝える
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('予約の削除中にエラーが発生しました:', error);
    return NextResponse.json({ success: false, error: '削除に失敗しました' }, { status: 500 });
  }
}
