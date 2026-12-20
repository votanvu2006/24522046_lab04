import { Link } from "react-router";

const players = [
  { id: "himass", name: "Himass" },
  { id: "tanvuu", name: "TanVuu" },
];

export function FairPlayAppealPortal() {
  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">LAB 04 · HOMEWORK 04</p>
        <h1>Fair-Play Comparison</h1>
        <p className="subtitle">
          Truy cập hồ sơ khiếu nại và theo dõi phần so sánh.
        </p>
      </header>

      <section aria-labelledby="hw4-dossiers-title">
        <h2 id="hw4-dossiers-title">Hồ sơ người chơi</h2>

        <ul className="case-list">
          {players.map((player) => (
            <li key={player.id}>
              <Link
                className="case-link"
                to={`/dossier/${player.id}`}
              >
                <strong>{player.name}</strong>
                <span>Hồ sơ và thời hạn khiếu nại →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="dossier-panel matrix-section"
        aria-labelledby="matrix-title"
      >
        <h2 id="matrix-title">Ma trận so sánh mức bất tương xứng</h2>

        <p className="matrix-notice">
          Chờ giảng viên xác nhận dữ liệu đầu vào và công thức tính.
          Chưa có kết quả đánh giá cho các hồ sơ.
        </p>

        <div className="matrix-scroll">
          <table className="comparison-table">
            <caption>Trạng thái chuẩn bị dữ liệu so sánh</caption>

            <thead>
              <tr>
                <th scope="col">Người chơi</th>
                <th scope="col">Dữ liệu vụ việc</th>
                <th scope="col">Quy tắc tính</th>
                <th scope="col">Kết quả</th>
              </tr>
            </thead>

            <tbody>
              {players.map((player) => (
                <tr key={player.id}>
                  <th scope="row">{player.name}</th>
                  <td>Chưa xác nhận</td>
                  <td>Chưa xác nhận</td>
                  <td>Chưa tính</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="field-help">
          Bảng hiện tại chỉ thể hiện trạng thái chuẩn bị,
          chưa phải ma trận tính toán được yêu cầu trong slide 33.
        </p>
      </section>
    </main>
  );
}