import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [user, setUser] = useState(null);
  const [loans, setLoans] = useState([]);
  const [amount, setAmount] = useState(1000);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [message, setMessage] = useState('');

  const API_URL = 'http://localhost:5000/api';

  // 获取标的
  const fetchLoans = async () => {
    try {
      const res = await axios.get(`${API_URL}/loans`);
      setLoans(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // 模拟登录（实际项目会用真实登录）
  const loginDemo = () => {
    setUser({ id: 1, username: "测试用户", balance: 10000 });
    setMessage("已进入演示模式");
  };

  // 投资
  const invest = async (loan) => {
    if (!user) {
      setMessage("请先点击右上角'演示登录'");
      return;
    }
    if (amount > user.balance) {
      setMessage("余额不足！");
      return;
    }

    try {
      // 模拟投资成功
      setUser(prev => ({ ...prev, balance: prev.balance - amount }));
      setMessage(`投资成功！${amount}元 已投向 "${loan.title}"`);
      
      // 刷新列表
      fetchLoans();
    } catch (err) {
      setMessage("投资失败，请重试");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <nav className="bg-slate-900 border-b border-slate-700 p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-emerald-400">MicroVest</h1>
          {user ? (
            <div className="flex items-center gap-4">
              <span>余额: ¥{user.balance}</span>
              <span>欢迎, {user.username}</span>
            </div>
          ) : (
            <button 
              onClick={loginDemo}
              className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded-lg font-medium"
            >
              演示登录
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-8 text-center">微投资平台 Demo</h2>

        {message && (
          <div className="bg-emerald-900 border border-emerald-700 p-4 rounded-xl mb-6 text-center">
            {message}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* 投资标的列表 */}
          <div>
            <h3 className="text-xl font-semibold mb-4">可投资项目</h3>
            <div className="space-y-4">
              {loans.map(loan => (
                <div key={loan.id} className="bg-slate-900 border border-slate-700 p-6 rounded-2xl hover:border-emerald-500 transition">
                  <h4 className="text-lg font-medium">{loan.title}</h4>
                  <p className="text-slate-400 mt-1">{loan.description}</p>
                  
                  <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                    <div>金额: <span className="font-medium">¥{loan.amount}</span></div>
                    <div>利率: <span className="text-emerald-400">{loan.interest_rate}%</span></div>
                    <div>期限: {loan.term_days}天</div>
                  </div>

                  <button 
                    onClick={() => setSelectedLoan(loan)}
                    className="mt-4 w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl font-medium"
                  >
                    立即投资
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 投资面板 */}
          <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl h-fit sticky top-6">
            <h3 className="text-xl font-semibold mb-6">投资面板</h3>
            
            {selectedLoan ? (
              <div>
                <p className="mb-4">投资项目: <strong>{selectedLoan.title}</strong></p>
                
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-600 rounded-xl p-4 text-2xl mb-6"
                  placeholder="投资金额"
                />

                <button 
                  onClick={() => invest(selectedLoan)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl text-lg font-medium"
                >
                  确认投资 ¥{amount}
                </button>

                <button 
                  onClick={() => setSelectedLoan(null)}
                  className="mt-3 w-full text-slate-400 hover:text-slate-200"
                >
                  取消
                </button>
              </div>
            ) : (
              <p className="text-slate-400">从左侧选择一个项目进行投资</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;