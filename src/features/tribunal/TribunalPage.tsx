import { Link, useParams } from "react-router";
import { AppealForm } from "./AppealForm";
import { AppealFormProvider } from "./AppealFormProvider";

const players = [
  { id: "himass", name: "Himass" },
  { id: "tanvuu", name: "TanVuu" },
];

export function TribunalPage() {
  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">LAB 04 · HOMEWORK 02</p>
        <h1>Fair-Play Appeal Tribunal</h1>
        <p className="subtitle">
          Chọn hồ sơ để xem thông tin và gửi khiếu nại.
        </p>
      </header>

      <section aria-labelledby="dossier-list-title">
        <h2 id="dossier-list-title">Danh sách hồ sơ</h2>

        <ul className="case-list">
          {players.map((player) => (
            <li key={player.id}>
              <Link
                className="case-link"
                to={`/dossier/${player.id}`}
              >
                <strong>{player.name}</strong>
                <span>Xem hồ sơ →</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="subtitle">
          Giao diện phục vụ bài tập, chưa thể hiện kết luận về người chơi.
        </p>
      </section>
    </main>
  );
}

export function DossierPage() {
  const { playerID } = useParams<{ playerID: string }>();
  const player = players.find((item) => item.id === playerID);

  if (!player) {
    return (
      <main className="app">
        <h1>Không tìm thấy hồ sơ</h1>
        <p className="subtitle">Mã người chơi không tồn tại.</p>
        <Link to="/tribunal">← Về danh sách hồ sơ</Link>
      </main>
    );
  }

  return (
    <main className="app">
      <Link to="/tribunal">← Về danh sách hồ sơ</Link>

      <header className="page-header">
        <p className="eyebrow">PLAYER DOSSIER</p>
        <h1>{player.name}</h1>
        <p className="subtitle">Mã hồ sơ: {player.id}</p>
      </header>

      <section className="dossier-panel" aria-labelledby="appeal-title">
        <h2 id="appeal-title">Đơn khiếu nại</h2>

        <AppealFormProvider key={player.id}>
          <AppealForm playerId={player.id} />
        </AppealFormProvider>
      </section>
    </main>
  );
}