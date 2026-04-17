import React, { useState, useEffect } from "react";
import AuthNavbar from "../components/AuthNavbar";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import "../App.css";

const COLORS = ['#60a5fa', '#c084fc', '#f472b6', '#818cf8', '#34d399', '#fbbf24', '#f87171'];

function ReportPage() {
  const [metricsData, setMetricsData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [cmData, setCmData] = useState({ classes: [], matrix: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch ML Metrics
    fetch('http://127.0.0.1:5000/api/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.metrics) setMetricsData(data.metrics);
        if (data.cm) setCmData(data.cm);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching metrics:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const historyKey = user ? `predictionHistory_${user.email}` : 'predictionHistory';
    const history = JSON.parse(localStorage.getItem(historyKey)) || [];
    const categoryCounts = {};
    
    history.forEach(item => {
      const cat = item.result["Main Category"] || item.result.Category || "Unknown";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    
    const formattedData = Object.keys(categoryCounts).map(key => ({
      name: key,
      value: categoryCounts[key]
    }));
    
    setPieData(formattedData);
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'rgba(15, 23, 42, 0.9)', padding: '1rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: '#fff' }}>
          <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ margin: 0, color: entry.color, fontSize: '0.9rem' }}>
              {entry.name}: {entry.value}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'rgba(15, 23, 42, 0.9)', padding: '1rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: '#fff' }}>
          <p style={{ margin: 0, color: payload[0].payload.fill, fontWeight: 'bold' }}>
            {payload[0].name}: {payload[0].value} Predictions
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="App">
      <AuthNavbar />

      <div className="landing-container" style={{ paddingTop: '0' }}>
        <div className="header-section" style={{ marginBottom: "3rem" }}>
          <h2>Analytics Dashboard</h2>
          <p>Deep dive into your ML model performance and personal predicted style trends.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          
          {/* ML Performance Bar Chart */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#c084fc', fontSize: '1.8rem' }}>ML Model Performance</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '1.1rem' }}>Accuracy, Precision, Recall, & F1 Score %</p>
            </div>
            
            <div style={{ width: '100%', height: 450 }}>
              <ResponsiveContainer>
                  <BarChart
                    data={metricsData}
                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                  >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px', color: 'var(--text-primary)' }} />
                  <Bar dataKey="Train Acc" fill="#818cf8" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="Test Acc" fill="#34d399" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="Precision" fill="#c084fc" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="Recall" fill="#f472b6" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="F1 Score" fill="#fbbf24" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User History Pie Chart */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#c084fc', fontSize: '1.8rem' }}>Your Style Distribution</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '1.1rem' }}>Aggregated results from your history.</p>
            </div>

            <div style={{ width: '100%', height: 450 }}>
              {pieData.length === 0 ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
                  <p>Not enough predictions. Try generating a few more items first!</p>
                </div>
              ) : (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={100}
                      outerRadius={150}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<CustomPieTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>

        {/* Confusion Matrix Table */}
        <div className="glass-card" style={{ padding: '2rem', marginTop: '2rem' }}>
          <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#c084fc', fontSize: '1.8rem' }}>Detailed Confusion Matrix</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '1.1rem' }}>Across all {cmData.classes.length} fashion categories</p>
          </div>
          
          <div style={{ overflowX: 'auto', maxHeight: '600px', overflowY: 'auto', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <table style={{ minWidth: '100%', borderCollapse: 'collapse', textAlign: 'center', color: '#fff', fontSize: '0.9rem' }}>
              <thead style={{ position: 'sticky', top: 0, background: '#1e293b', zIndex: 10 }}>
                <tr>
                  <th style={{ padding: '15px', borderBottom: '2px solid rgba(255,255,255,0.1)', background: '#1e293b', position: 'sticky', left: 0, zIndex: 11 }}>True \ Predicted</th>
                  {cmData.classes.map(cls => (
                    <th key={cls} style={{ padding: '15px', borderBottom: '2px solid rgba(255,255,255,0.1)', minWidth: '100px' }}>{cls}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cmData.matrix.map((row, i) => (
                  <tr key={cmData.classes[i]}>
                    <td style={{ padding: '15px', fontWeight: 'bold', borderRight: '2px solid rgba(255,255,255,0.1)', background: '#1e293b', position: 'sticky', left: 0, zIndex: 5 }}>{cmData.classes[i]}</td>
                    {row.map((val, j) => {
                      const maxVal = Math.max(...cmData.matrix.flat());
                      const intensity = val / (maxVal || 1);
                      const bg = i === j ? `rgba(52, 211, 153, ${Math.max(0.1, intensity)})` : `rgba(248, 113, 113, ${Math.max(0, intensity * 0.5)})`;
                      return (
                        <td key={`${i}-${j}`} style={{ padding: '15px', backgroundColor: bg, border: '1px solid rgba(255,255,255,0.03)', color: val > 0 ? '#fff' : 'rgba(255,255,255,0.2)' }}>
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Green highlight indicates correct predictions (diagonal).
          </div>
        </div>
      </div>
    </div>
  );
}


export default ReportPage;
