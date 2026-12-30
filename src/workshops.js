// Studio names and exhibit installations for the game's electives.
const rooms=[
 ['拱券模型室','arch'],['纸艺结构工坊','frame'],['桥梁模型室','bridge'],['传热演示室','tube'],['微格教学室','screen'],
 ['保育测绘室','arch'],['经济案例室','chart'],['编程机房','screen'],['控制工程实训室','arm'],['对称几何教室','orbit'],
 ['化学演示室','tube'],['诗词研读室','books'],['雨水花园工坊','green'],['教学设计室','books'],['海洋观测室','ship'],
 ['校园测绘室','survey'],['木作工坊','frame'],['天文观测室','scope'],['建筑模型室','arch'],['电路实验室','screen'],
 ['植物观察室','green'],['档案研读室','books'],['织造工坊','loom'],['田野资料室','books'],['客流数据实验室','chart'],
 ['创业案例室','chart'],['幕墙构造室','frame'],['海水观测室','ship'],['牙体模型室','tooth'],['力学演示室','bridge'],
 ['草地调查室','green'],['船体模型工坊','ship'],['组合数学工坊','orbit'],['材料光学室','lens'],['数字采样室','screen'],
 ['交通仿真实训室','road'],['导视设计工坊','frame'],['空间构成工坊','arch'],['采光模型室','frame'],['能源计量室','rotor'],
 ['全媒体编辑室','camera'],['动力机械工坊','rotor'],['材料展样室','rocks'],['轨道演示室','orbit'],['交通模型室','road'],
 ['风洞模型室','plane'],['光具座实验室','lens'],['计算机实训室','screen'],['节水演示室','tube'],['农学观察室','green'],
 ['声学演示室','wave'],['光谱实验室','lens'],['岩石标本室','rocks']
]
export const workshops=rooms.map(([title,exhibit])=>({title,exhibit}))
